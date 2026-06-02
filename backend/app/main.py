import os
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from jose import JWTError, jwt
from typing import List, Optional
import re

from app.config import settings
from app.database import Base, engine, get_db
from app.models import User, Work, AnalysisResult
from app import schemas
from app.storage import storage_service
from app.openai_service import openai_service
from app.report_service import report_service

# Auto-create tables (for easy local SQLite startup)
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import hashlib

# Authentication Utilities (Secure PBKDF2 Hashing - Zero Dependencies)
def get_password_hash(password: str) -> str:
    salt = "giftedscore-secure-salt-hash-12345"
    return hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    ).hex()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return get_password_hash(plain_password) == hashed_password

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login-form")

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        user_id: int = payload.get("user_id")
        if email is None or user_id is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email, user_id=user_id)
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.id == token_data.user_id).first()
    if user is None:
        raise credentials_exception
    return user

def generate_slug(name: str) -> str:
    """Generates a clean URL slug from name."""
    slug = name.lower()
    # Replace Turkish characters
    replacements = {
        'ı': 'i', 'ş': 's', 'ğ': 'g', 'ç': 'c', 'ö': 'o', 'ü': 'u',
        'ş': 's', 'ğ': 'g', 'ç': 'c', 'ö': 'o', 'ü': 'u'
    }
    for search, replace in replacements.items():
        slug = slug.replace(search, replace)
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s-]+', '-', slug).strip('-')
    return slug

# Background Analysis Runner
def run_ai_analysis(work_id: int, db_session_maker, user_name: str, creator_type: str):
    """
    Executes OpenAI analysis in the background and saves it.
    Mimics AWS SQS/Lambda flow locally using FastAPI Background Tasks.
    """
    # Create its own DB session for safety in background threads
    db = db_session_maker()
    try:
        work = db.query(Work).filter(Work.id == work_id).first()
        if not work:
            return
            
        work.status = "analyzing"
        db.commit()
        
        # Read the file content or crawl link or convert image to base64
        import base64
        import urllib.request
        import re
        
        content_text = ""
        image_base64 = None
        
        if work.file_url and os.path.exists(work.file_url):
            try:
                # Basic parser: Read raw text if TXT or extract metadata
                if work.work_type in ("TXT", "DOCX", "PDF"):
                    with open(work.file_url, "r", encoding="utf-8", errors="ignore") as f:
                        content_text = f.read(5000) # Read first 5000 chars for analysis
                elif work.work_type in ("JPG", "PNG", "JPEG"):
                    with open(work.file_url, "rb") as img_f:
                        image_base64 = base64.b64encode(img_f.read()).decode("utf-8")
            except Exception as e:
                print(f"[BackgroundWorker] Error reading file: {e}")
                
        elif work.work_type == "LINK" and work.external_link:
            try:
                req = urllib.request.Request(
                    work.external_link,
                    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
                )
                with urllib.request.urlopen(req, timeout=10) as response:
                    html = response.read().decode('utf-8', errors='ignore')
                    # Isolate body
                    body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.IGNORECASE | re.DOTALL)
                    text_content = body_match.group(1) if body_match else html
                    # Strip scripts and styles
                    text_content = re.sub(r'<script[^>]*>.*?</script>', '', text_content, flags=re.DOTALL | re.IGNORECASE)
                    text_content = re.sub(r'<style[^>]*>.*?</style>', '', text_content, flags=re.DOTALL | re.IGNORECASE)
                    # Strip HTML tags
                    text_content = re.sub(r'<[^>]+>', ' ', text_content)
                    # Clean whitespace
                    text_content = re.sub(r'\s+', ' ', text_content).strip()
                    content_text = text_content[:5000] # Use first 5000 chars
            except Exception as e:
                print(f"[BackgroundWorker] Error scraping URL {work.external_link}: {e}")
                
        # If no text could be read, use the description
        if not content_text and not image_base64:
            content_text = work.description or f"This is a creative work of type {work.work_type} titled '{work.title}'."
            
        # Call OpenAI Service
        analysis_data = openai_service.analyze_work(
            file_content=content_text,
            title=work.title,
            work_type=work.work_type,
            creator_type=creator_type,
            description=work.description or "",
            image_base64=image_base64
        )
        
        # Save Analysis Result
        result = AnalysisResult(
            work_id=work.id,
            user_id=work.user_id,
            originality_score=analysis_data.get("originality_score", 80),
            depth_score=analysis_data.get("depth_score", 80),
            technical_score=analysis_data.get("technical_score", 80),
            consistency_score=analysis_data.get("consistency_score", 80),
            emotional_impact_score=analysis_data.get("emotional_impact_score", 80),
            cultural_value_score=analysis_data.get("cultural_value_score", 80),
            visibility_potential_score=analysis_data.get("visibility_potential_score", 80),
            summary=analysis_data.get("summary", ""),
            strengths=";".join(analysis_data.get("strengths", [])),
            weaknesses=";".join(analysis_data.get("weaknesses", [])),
            recommendations=";".join(analysis_data.get("recommendations", [])),
        )
        db.add(result)
        
        # Compile PDF Report
        report_dir = "./reports"
        os.makedirs(report_dir, exist_ok=True)
        pdf_path = os.path.join(report_dir, f"report_{work.id}.pdf")
        
        # Format lists back into raw arrays for ReportLab
        formatted_analysis = analysis_data.copy()
        
        report_service.generate_pdf_report(
            user_name=user_name,
            creator_type=creator_type,
            work_title=work.title,
            analysis=formatted_analysis,
            output_path=pdf_path
        )
        
        work.status = "completed"
        db.commit()
        print(f"[BackgroundWorker] Completed analysis for work: {work_id}")
        
    except Exception as e:
        print(f"[BackgroundWorker] FAILED analysis for work: {work_id}. Error: {e}")
        try:
            work = db.query(Work).filter(Work.id == work_id).first()
            if work:
                work.status = "failed"
                db.commit()
        except Exception:
            pass
    finally:
        db.close()


# API Endpoint Routing

@app.post(f"{settings.API_V1_STR}/auth/register", response_model=schemas.Token)
def register(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check duplicate
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email address is already in use.")
        
    # Generate unique slug
    base_slug = generate_slug(user_in.name)
    slug = base_slug
    counter = 1
    while db.query(User).filter(User.public_profile_slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1
        
    hashed_password = get_password_hash(user_in.password)
    user = User(
        name=user_in.name,
        email=user_in.email,
        hashed_password=hashed_password,
        country=user_in.country,
        city=user_in.city,
        creator_type=user_in.creator_type,
        short_bio=user_in.short_bio,
        public_profile_slug=slug
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    access_token = create_access_token(data={"sub": user.email, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer"}


@app.post(f"{settings.API_V1_STR}/auth/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_credentials.email).first()
    if not user or not verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email address or password.")
        
    access_token = create_access_token(data={"sub": user.email, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer"}


@app.post(f"{settings.API_V1_STR}/auth/login-form", response_model=schemas.Token)
def login_form(username: str = Form(...), password: str = Form(...), db: Session = Depends(get_db)):
    """OAuth2 compatible password login flow for Swagger UI testing."""
    user = db.query(User).filter(User.email == username).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email address or password.")
        
    access_token = create_access_token(data={"sub": user.email, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer"}


@app.get(f"{settings.API_V1_STR}/users/me", response_model=schemas.UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# Portfolio Upload Endpoint
@app.post(f"{settings.API_V1_STR}/works/upload", response_model=schemas.WorkResponse)
def upload_work(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    work_type: str = Form(...), # PDF, DOCX, TXT, JPG, PNG, LINK, PASTE
    description: Optional[str] = Form(None),
    language: Optional[str] = Form("tr"),
    external_link: Optional[str] = Form(None),
    creator_type: Optional[str] = Form(None), # Allow per-work custom evaluation theme!
    pasted_text: Optional[str] = Form(None), # Plain text pasted directly in the UI
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_path = None
    
    if work_type.upper() == "PASTE" and pasted_text:
        # Save the pasted text to a file on the server so the parsing pipeline runs identically
        import time
        os.makedirs("./uploads", exist_ok=True)
        file_name = f"pasted_{current_user.id}_{int(time.time())}.txt"
        file_path = os.path.join("./uploads", file_name)
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(pasted_text)
        work_type = "TXT" # Process natively as a text file
        
    elif file:
        file_path = storage_service.save_file(file, current_user.id)
        
    work = Work(
        user_id=current_user.id,
        title=title,
        work_type=work_type.upper(),
        file_url=file_path,
        external_link=external_link,
        description=description,
        language=language,
        status="pending"
    )
    db.add(work)
    db.commit()
    db.refresh(work)
    
    # Trigger background AI analysis queue mock
    from app.database import SessionLocal
    background_tasks.add_task(
        run_ai_analysis,
        work.id,
        SessionLocal,
        current_user.name,
        creator_type or current_user.creator_type # Pass dynamic or fallback category
    )
    
    return work


@app.get(f"{settings.API_V1_STR}/works", response_model=List[schemas.WorkResponse])
def get_user_works(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Work).filter(Work.user_id == current_user.id).order_by(Work.created_at.desc()).all()


@app.get(f"{settings.API_V1_STR}/works/{{work_id}}")
def get_work_details(work_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    work = db.query(Work).filter(Work.id == work_id, Work.user_id == current_user.id).first()
    if not work:
        raise HTTPException(status_code=404, detail="Work not found.")
        
    analysis = db.query(AnalysisResult).filter(AnalysisResult.work_id == work.id).first()
    
    analysis_data = None
    if analysis:
        analysis_data = {
            "id": analysis.id,
            "work_id": analysis.work_id,
            "user_id": analysis.user_id,
            "originality_score": analysis.originality_score,
            "depth_score": analysis.depth_score,
            "technical_score": analysis.technical_score,
            "consistency_score": analysis.consistency_score,
            "emotional_impact_score": analysis.emotional_impact_score,
            "cultural_value_score": analysis.cultural_value_score,
            "visibility_potential_score": analysis.visibility_potential_score,
            "summary": analysis.summary,
            "strengths": analysis.strengths.split(";") if analysis.strengths else [],
            "weaknesses": analysis.weaknesses.split(";") if analysis.weaknesses else [],
            "recommendations": analysis.recommendations.split(";") if analysis.recommendations else [],
            "created_at": analysis.created_at
        }
        
    return {
        "work": {
            "id": work.id,
            "title": work.title,
            "work_type": work.work_type,
            "file_url": storage_service.get_download_url(work.file_url) if work.file_url else None,
            "external_link": work.external_link,
            "description": work.description,
            "language": work.language,
            "status": work.status,
            "created_at": work.created_at
        },
        "analysis": analysis_data
    }


@app.get(f"{settings.API_V1_STR}/works/{{work_id}}/report")
def download_pdf_report(work_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    work = db.query(Work).filter(Work.id == work_id, Work.user_id == current_user.id).first()
    if not work:
        raise HTTPException(status_code=404, detail="Work not found.")
        
    pdf_path = f"./reports/report_{work.id}.pdf"
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="Report is not ready yet or was not found.")
        
    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"Gifted_Score_Report_{generate_slug(work.title)}.pdf"
    )


# Public Creator Profile Endpoint
@app.get(f"{settings.API_V1_STR}/profile/{{slug}}")
def get_public_profile(slug: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.public_profile_slug == slug).first()
    if not user:
        raise HTTPException(status_code=404, detail="Creator profile not found.")
        
    # Get completed works of this user
    works = db.query(Work).filter(Work.user_id == user.id, Work.status == "completed").order_by(Work.created_at.desc()).all()
    
    # Calculate overall stats
    completed_analyses = db.query(AnalysisResult).filter(AnalysisResult.user_id == user.id).all()
    
    avg_score = 0
    strongest_areas = []
    
    if completed_analyses:
        total_scores = []
        strengths_counts = {}
        for a in completed_analyses:
            sub = [a.originality_score, a.depth_score, a.technical_score, a.consistency_score, 
                   a.emotional_impact_score, a.cultural_value_score, a.visibility_potential_score]
            total_scores.append(int(round(sum(sub) / len(sub))))
            # Count strengths
            if a.strengths:
                for s in a.strengths.split(";"):
                    strengths_counts[s] = strengths_counts.get(s, 0) + 1
                    
        avg_score = int(round(sum(total_scores) / len(total_scores)))
        # Top 3 strengths
        sorted_strengths = sorted(strengths_counts.items(), key=lambda x: x[1], reverse=True)
        strongest_areas = [item[0] for item in sorted_strengths[:3]]

    return {
        "creator": {
            "name": user.name,
            "creator_type": user.creator_type,
            "country": user.country,
            "city": user.city,
            "short_bio": user.short_bio,
            "public_profile_slug": user.public_profile_slug,
            "created_at": user.created_at
        },
        "stats": {
            "overall_score": avg_score,
            "strongest_areas": strongest_areas,
            "total_works": len(works)
        },
        "works": [
            {
                "id": w.id,
                "title": w.title,
                "work_type": w.work_type,
                "description": w.description,
                "created_at": w.created_at,
                "overall_score": int(round(sum([
                    w.analysis_result.originality_score,
                    w.analysis_result.depth_score,
                    w.analysis_result.technical_score,
                    w.analysis_result.consistency_score,
                    w.analysis_result.emotional_impact_score,
                    w.analysis_result.cultural_value_score,
                    w.analysis_result.visibility_potential_score
                ]) / 7)) if w.analysis_result else None
            } for w in works
        ]
    }

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    country = Column(String, nullable=True)
    city = Column(String, nullable=True)
    creator_type = Column(String, nullable=False) # e.g., "Writer / Poet", "Visual Artist", etc.
    short_bio = Column(Text, nullable=True)
    public_profile_slug = Column(String, unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    works = relationship("Work", back_populates="user", cascade="all, delete-orphan")
    analysis_results = relationship("AnalysisResult", back_populates="user", cascade="all, delete-orphan")


class Work(Base):
    __tablename__ = "works"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    work_type = Column(String, nullable=False) # PDF, DOCX, TXT, JPG, PNG, LINK
    file_url = Column(String, nullable=True) # local file path or S3 URL
    external_link = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    language = Column(String, default="tr")
    status = Column(String, default="pending") # pending, analyzing, completed, failed
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="works")
    analysis_result = relationship("AnalysisResult", uselist=False, back_populates="work", cascade="all, delete-orphan")


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    work_id = Column(Integer, ForeignKey("works.id", ondelete="CASCADE"), unique=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Scores (0-100)
    originality_score = Column(Integer, default=0)
    depth_score = Column(Integer, default=0)
    technical_score = Column(Integer, default=0)
    consistency_score = Column(Integer, default=0)
    emotional_impact_score = Column(Integer, default=0)
    cultural_value_score = Column(Integer, default=0)
    visibility_potential_score = Column(Integer, default=0)
    
    # Qualitative analysis
    summary = Column(Text, nullable=False)
    strengths = Column(Text, nullable=False)      # Stored as a semi-colon separated string or raw text block
    weaknesses = Column(Text, nullable=False)     # Stored as a semi-colon separated string or raw text block
    recommendations = Column(Text, nullable=False) # Stored as a semi-colon separated string or raw text block
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    work = relationship("Work", back_populates="analysis_result")
    user = relationship("User", back_populates="analysis_results")

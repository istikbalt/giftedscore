from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    country: Optional[str] = None
    city: Optional[str] = None
    creator_type: str = Field(description="Writer / Poet, Visual Artist, Musician, Content Creator, Researcher / Thinker")
    short_bio: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    public_profile_slug: str
    created_at: datetime

    class Config:
        from_attributes = True

# Work Schemas
class WorkBase(BaseModel):
    title: str
    work_type: str # PDF, DOCX, TXT, JPG, PNG, LINK
    external_link: Optional[str] = None
    description: Optional[str] = None
    language: Optional[str] = "tr"

class WorkCreate(WorkBase):
    pass

class WorkResponse(WorkBase):
    id: int
    user_id: int
    file_url: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# AnalysisResult Schemas
class AnalysisResultResponse(BaseModel):
    id: int
    work_id: int
    user_id: int
    originality_score: int
    depth_score: int
    technical_score: int
    consistency_score: int
    emotional_impact_score: int
    cultural_value_score: int
    visibility_potential_score: int
    summary: str
    strengths: str
    weaknesses: str
    recommendations: str
    created_at: datetime

    class Config:
        from_attributes = True

# Aggregated Creator Report Schema
class CreatorReportResponse(BaseModel):
    overall_score: int
    strongest_areas: List[str]
    development_areas: List[str]
    summary: str
    recommendations: List[str]
    recent_analyses: List[AnalysisResultResponse]

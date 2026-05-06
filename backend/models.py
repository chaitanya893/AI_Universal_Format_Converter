from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserInDB(BaseModel):
    name: str
    email: EmailStr
    hashed_password: str
    role: str = "User" # or Admin
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class ConversionHistoryCreate(BaseModel):
    user_id: str
    conversion_type: str
    file_id: str
    original_filename: str

class ConversionHistoryResponse(BaseModel):
    id: str
    user_id: str
    conversion_type: str
    file_id: str
    original_filename: str
    created_at: datetime

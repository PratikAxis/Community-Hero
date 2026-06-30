from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import os
import jwt
from datetime import datetime, timedelta, timezone

router = APIRouter()
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "hackathon_secret_key")

class LoginRequest(BaseModel):
    role: str # 'citizen' or 'stakeholder'

class AuthResponse(BaseModel):
    token: str
    user_id: int
    name: str
    role: str

@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest):
    if req.role not in ["citizen", "stakeholder"]:
        raise HTTPException(status_code=400, detail="Invalid role")
        
    # Mock predefined users based on role
    if req.role == "citizen":
        user_id = 1
        name = "Ramesh Kumar"
    else:
        user_id = 4
        name = "Officer Patil"
        
    payload = {
        "sub": str(user_id),
        "role": req.role,
        "name": name,
        "exp": datetime.now(timezone.utc) + timedelta(days=1)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    
    return AuthResponse(token=token, user_id=user_id, name=name, role=req.role)

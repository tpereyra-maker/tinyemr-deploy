from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from sqlmodel import Session
from ..deps import get_session
from ..crud import get_user_by_email, create_user
from ..security import verify_password, create_access_token, decode_token

router = APIRouter()
bearer = HTTPBearer(auto_error=False)

class LoginPayload(BaseModel):
    email: str
    password: str

class RegisterPayload(BaseModel):
    email: str
    password: str
    name: str = ""
    role: str = "provider"

@router.post("/login")
def login(payload: LoginPayload, session: Session = Depends(get_session)):
    user = get_user_by_email(session, payload.email)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token(user.email)
    return {"access_token": token, "token_type": "bearer", "user": {"email": user.email, "name": user.name, "role": user.role}}

@router.post("/register")
def register(payload: RegisterPayload, session: Session = Depends(get_session)):
    existing = get_user_by_email(session, payload.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = create_user(session, payload.email, payload.password, payload.name, payload.role)
    return {"email": user.email, "name": user.name, "role": user.role}

def require_user(credentials: HTTPAuthorizationCredentials = Depends(bearer), session: Session = Depends(get_session)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        data = decode_token(credentials.credentials)
        email = data.get("sub")
        user = get_user_by_email(session, email)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

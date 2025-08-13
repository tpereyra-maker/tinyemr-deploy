from fastapi import APIRouter, Depends
from typing import List
from sqlmodel import Session
from ..models import VisitCreate, VisitRead
from ..crud import create_visit, list_visits_by_patient
from ..deps import get_session
from .auth import require_user

router = APIRouter()

@router.get("/by-patient/{patient_id}", response_model=List[VisitRead])
def api_list_visits_by_patient(patient_id: int, user=Depends(require_user), session: Session = Depends(get_session)):
    return list_visits_by_patient(session, patient_id)

@router.post("/", response_model=VisitRead, status_code=201)
def api_create_visit(payload: VisitCreate, user=Depends(require_user), session: Session = Depends(get_session)):
    return create_visit(session, payload)

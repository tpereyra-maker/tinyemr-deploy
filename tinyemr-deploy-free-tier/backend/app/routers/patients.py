from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlmodel import Session
from ..models import Patient, PatientCreate, PatientUpdate, PatientRead
from ..crud import create_patient, list_patients, get_patient, update_patient
from ..deps import get_session
from .auth import require_user

router = APIRouter()

@router.get("/", response_model=List[PatientRead])
def api_list_patients(user=Depends(require_user), session: Session = Depends(get_session)):
    return list_patients(session)

@router.post("/", response_model=PatientRead, status_code=201)
def api_create_patient(payload: PatientCreate, user=Depends(require_user), session: Session = Depends(get_session)):
    return create_patient(session, payload)

@router.get("/{patient_id}", response_model=PatientRead)
def api_get_patient(patient_id: int, user=Depends(require_user), session: Session = Depends(get_session)):
    p = get_patient(session, patient_id)
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    return p

@router.put("/{patient_id}", response_model=PatientRead)
def api_update_patient(patient_id: int, payload: PatientUpdate, user=Depends(require_user), session: Session = Depends(get_session)):
    updated = update_patient(session, patient_id, payload.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Patient not found")
    return updated

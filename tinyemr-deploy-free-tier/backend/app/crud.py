from typing import List, Optional
from sqlmodel import Session, select
from .models import Patient, PatientCreate, PatientUpdate, Visit, VisitCreate, User
from .security import hash_password

# Users
def get_user_by_email(session: Session, email: str) -> Optional[User]:
    stmt = select(User).where(User.email == email)
    return session.exec(stmt).first()

def create_user(session: Session, email: str, password: str, name: str = "", role: str = "admin") -> User:
    user = User(email=email, name=name, role=role, password_hash=hash_password(password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return user

# Patients
def create_patient(session: Session, data: PatientCreate) -> Patient:
    obj = Patient(**data.dict())
    session.add(obj)
    session.commit()
    session.refresh(obj)
    return obj

def list_patients(session: Session) -> List[Patient]:
    return session.exec(select(Patient).order_by(Patient.created_at.desc())).all()

def get_patient(session: Session, patient_id: int) -> Optional[Patient]:
    return session.get(Patient, patient_id)

def update_patient(session: Session, patient_id: int, data: dict) -> Optional[Patient]:
    obj = session.get(Patient, patient_id)
    if not obj:
        return None
    for k, v in data.items():
        if v is not None:
            setattr(obj, k, v)
    session.add(obj)
    session.commit()
    session.refresh(obj)
    return obj

# Visits
def create_visit(session: Session, data: VisitCreate) -> Visit:
    obj = Visit(**data.dict())
    session.add(obj)
    session.commit()
    session.refresh(obj)
    return obj

def list_visits_by_patient(session: Session, patient_id: int):
    from sqlmodel import select
    return session.exec(select(Visit).where(Visit.patient_id == patient_id).order_by(Visit.created_at.desc())).all()

from typing import Optional, List
from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship, Column, JSON

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    name: Optional[str] = None
    role: str = Field(default="admin")  # admin, provider, ma, frontdesk
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PatientBase(SQLModel):
    name: str
    dob: str  # ISO date string for simplicity
    mrn: Optional[str] = None
    phone: Optional[str] = None

class Patient(PatientBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    visits: List["Visit"] = Relationship(back_populates="patient")

class PatientRead(PatientBase):
    id: int
    created_at: datetime

class PatientCreate(PatientBase):
    pass

class PatientUpdate(SQLModel):
    name: Optional[str] = None
    dob: Optional[str] = None
    mrn: Optional[str] = None
    phone: Optional[str] = None

class VisitBase(SQLModel):
    patient_id: int = Field(index=True, foreign_key="patient.id")
    chief_complaint: Optional[str] = None
    vitals_json: Optional[dict] = Field(default=None, sa_column=Column(JSON))
    assessment: Optional[str] = None
    plan: Optional[str] = None
    dx_codes: Optional[str] = None
    phq_trigger: Optional[bool] = False

class Visit(VisitBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    patient: Optional[Patient] = Relationship(back_populates="visits")

class VisitRead(VisitBase):
    id: int
    created_at: datetime

class VisitCreate(VisitBase):
    pass

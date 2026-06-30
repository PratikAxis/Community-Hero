from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime, timezone

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    role = Column(String) # 'citizen' or 'stakeholder'
    ward = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))

class Issue(Base):
    __tablename__ = "issues"
    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(String, unique=True, index=True, nullable=True)  # e.g. CH-2026-0001
    title = Column(String)
    description = Column(Text)                    # AI professional description (editable)
    original_description = Column(Text)           # Raw user input
    professional_description = Column(Text)       # AI-polished complaint
    category = Column(String)
    department = Column(String)
    assigned_department = Column(String)          # Department currently assigned
    severity = Column(String)                     # low, medium, high, critical
    priority_level = Column(String)               # Low / Medium / High / Critical
    status = Column(String, default="Submitted")  # Submitted, Verified, Assigned, In Progress, Resolved
    priority_score = Column(Float, default=0.0)
    confidence_score = Column(Float, default=0.0) # AI confidence 0.0-1.0
    report_count = Column(Integer, default=1)
    
    location_lat = Column(Float)
    location_lng = Column(Float)
    location_label = Column(String)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None), onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    resolved_at = Column(DateTime, nullable=True)
    
    ai_summary = Column(Text)
    ai_keywords = Column(String)                  # comma separated keywords
    
    # Resolution evidence
    completion_photo_path = Column(String, nullable=True)  # base64 or path
    resolution_notes = Column(Text, nullable=True)
    
    is_duplicate = Column(Boolean, default=False)
    parent_issue_id = Column(Integer, ForeignKey("issues.id"), nullable=True)
    
    photos = relationship("IssuePhoto", back_populates="issue")
    reports = relationship("IssueReport", back_populates="issue")
    status_updates = relationship("StatusUpdate", back_populates="issue")

class IssuePhoto(Base):
    __tablename__ = "issue_photos"
    id = Column(Integer, primary_key=True, index=True)
    issue_id = Column(Integer, ForeignKey("issues.id"))
    file_path = Column(String)                    # base64 or path
    photo_type = Column(String, default="report") # report or completion
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    uploaded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    
    issue = relationship("Issue", back_populates="photos")

class IssueReport(Base):
    __tablename__ = "issue_reports"
    id = Column(Integer, primary_key=True, index=True)
    issue_id = Column(Integer, ForeignKey("issues.id"))
    citizen_id = Column(Integer, ForeignKey("users.id"))
    reported_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    confirmed_resolved = Column(Boolean, nullable=True)
    
    issue = relationship("Issue", back_populates="reports")

class StatusUpdate(Base):
    __tablename__ = "status_updates"
    id = Column(Integer, primary_key=True, index=True)
    issue_id = Column(Integer, ForeignKey("issues.id"))
    officer_id = Column(Integer, ForeignKey("users.id"))
    old_status = Column(String)
    new_status = Column(String)
    note = Column(Text)
    department = Column(String, nullable=True)    # Department at time of update
    photo_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    
    issue = relationship("Issue", back_populates="status_updates")

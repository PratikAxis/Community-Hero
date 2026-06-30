from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
import models
from services.ai_classifier import analyze_issue
from services.deduplicator import find_nearby_issues, find_duplicate
from services.scorer import calculate_priority_score, get_score_reasoning, get_priority_label

router = APIRouter()


def get_db():
    from main import SessionLocal
    if SessionLocal is None:
        raise HTTPException(status_code=503, detail="Database connection is not available")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def generate_ticket_id(db: Session) -> str:
    """Generate a unique ticket ID like CH-2026-0042."""
    year = datetime.now(timezone.utc).year
    # Count total issues to get next number
    count = db.query(models.Issue).count() + 1
    return f"CH-{year}-{count:04d}"


def issue_to_dict(issue: models.Issue, include_score_reasoning: bool = False) -> dict:
    """Serialize an Issue model to a JSON-safe dict."""
    days_open = (datetime.now(timezone.utc).replace(tzinfo=None) - issue.created_at).days if issue.created_at else 0
    d = {
        "id": issue.id,
        "ticket_id": issue.ticket_id,
        "title": issue.title,
        "description": issue.description,
        "original_description": issue.original_description,
        "professional_description": issue.professional_description,
        "category": issue.category,
        "department": issue.department,
        "assigned_department": issue.assigned_department or issue.department,
        "severity": issue.severity,
        "priority_level": issue.priority_level,
        "status": issue.status,
        "priority_score": issue.priority_score,
        "confidence_score": issue.confidence_score,
        "report_count": issue.report_count,
        "location_lat": issue.location_lat,
        "location_lng": issue.location_lng,
        "location_label": issue.location_label,
        "created_at": issue.created_at.isoformat() if issue.created_at else None,
        "updated_at": issue.updated_at.isoformat() if issue.updated_at else None,
        "resolved_at": issue.resolved_at.isoformat() if issue.resolved_at else None,
        "ai_summary": issue.ai_summary,
        "ai_keywords": issue.ai_keywords,
        "completion_photo_path": issue.completion_photo_path,
        "resolution_notes": issue.resolution_notes,
        "is_duplicate": issue.is_duplicate,
        "parent_issue_id": issue.parent_issue_id,
        "photos": [{"id": p.id, "file_path": p.file_path, "photo_type": p.photo_type} for p in issue.photos],
    }
    if include_score_reasoning:
        d["score_reasoning"] = get_score_reasoning(
            score=issue.priority_score,
            severity=issue.severity,
            safety_flag=False,
            report_count=issue.report_count,
            days_open=days_open
        )
    return d


# ─────────────────────────────────────────────
# Request/Response Models
# ─────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    description: str = ""
    image_base64: Optional[str] = None
    image_mime: Optional[str] = "image/jpeg"


class CheckDuplicatesRequest(BaseModel):
    location_lat: float
    location_lng: float
    category: str
    description: Optional[str] = ""


class IssueCreateReq(BaseModel):
    # User inputs
    original_description: str
    location_lat: float
    location_lng: float
    location_label: str
    image_base64: Optional[str] = None
    citizen_id: int = 1

    # AI-analyzed fields (can be overridden by user)
    title: Optional[str] = None
    category: Optional[str] = None
    department: Optional[str] = None
    severity: Optional[str] = None
    priority_level: Optional[str] = None
    professional_description: Optional[str] = None
    confidence_score: Optional[float] = None


class StatusUpdateReq(BaseModel):
    new_status: str
    note: Optional[str] = ""
    officer_id: int = 4
    department: Optional[str] = None
    completion_photo_base64: Optional[str] = None
    resolution_notes: Optional[str] = None


# ─────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────

@router.get("/")
def get_issues(
    db: Session = Depends(get_db),
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("priority_score"),
):
    """Get all issues with optional filtering."""
    query = db.query(models.Issue).filter(models.Issue.is_duplicate == False)

    if status:
        query = query.filter(models.Issue.status == status)
    if severity:
        query = query.filter(models.Issue.severity == severity)
    if category:
        query = query.filter(models.Issue.category == category)

    if sort_by == "priority_score":
        query = query.order_by(models.Issue.priority_score.desc())
    elif sort_by == "created_at":
        query = query.order_by(models.Issue.created_at.desc())

    issues = query.all()
    return [issue_to_dict(i, include_score_reasoning=True) for i in issues]


@router.get("/ticket/{ticket_id}")
def get_issue_by_ticket(ticket_id: str, db: Session = Depends(get_db)):
    """Look up an issue by its ticket ID (e.g. CH-2026-0001)."""
    issue = db.query(models.Issue).filter(models.Issue.ticket_id == ticket_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")

    updates = (
        db.query(models.StatusUpdate)
        .filter(models.StatusUpdate.issue_id == issue.id)
        .order_by(models.StatusUpdate.created_at.asc())
        .all()
    )

    updates_list = [{
        "id": u.id,
        "old_status": u.old_status,
        "new_status": u.new_status,
        "note": u.note,
        "department": u.department,
        "photo_path": u.photo_path,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    } for u in updates]

    return {"issue": issue_to_dict(issue, include_score_reasoning=True), "updates": updates_list}


@router.get("/{issue_id}")
def get_issue(issue_id: int, db: Session = Depends(get_db)):
    """Get a single issue by ID with its timeline updates."""
    issue = db.query(models.Issue).filter(models.Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    updates = (
        db.query(models.StatusUpdate)
        .filter(models.StatusUpdate.issue_id == issue_id)
        .order_by(models.StatusUpdate.created_at.asc())
        .all()
    )

    updates_list = [{
        "id": u.id,
        "old_status": u.old_status,
        "new_status": u.new_status,
        "note": u.note,
        "department": u.department,
        "photo_path": u.photo_path,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    } for u in updates]

    return {"issue": issue_to_dict(issue, include_score_reasoning=True), "updates": updates_list}


@router.post("/analyze")
def analyze_issue_endpoint(req: AnalyzeRequest):
    """
    Feature 1: Analyze a complaint with Gemini AI.
    Returns structured classification WITHOUT creating any DB record.
    """
    result = analyze_issue(
        description=req.description,
        image_base64=req.image_base64,
        image_mime=req.image_mime or "image/jpeg"
    )
    return {
        "title": result.short_title,
        "category": result.category,
        "department": result.department,
        "severity": result.severity,
        "priority_level": result.priority_level,
        "professional_description": result.professional_description,
        "summary": result.summary,
        "keywords": result.keywords,
        "confidence_score": result.confidence_score,
        "estimated_response_days": result.estimated_response_days,
        "safety_flag": result.safety_flag,
    }


@router.post("/check-duplicates")
def check_duplicates(req: CheckDuplicatesRequest, db: Session = Depends(get_db)):
    """
    Feature 2: Check for nearby duplicate issues.
    Returns list of candidates WITHOUT creating any DB record.
    """
    nearby = find_nearby_issues(
        session=db,
        lat=req.location_lat,
        lng=req.location_lng,
        category=req.category,
        description=req.description,
        radius_m=300.0
    )
    return {"duplicates": nearby, "count": len(nearby)}


@router.post("/")
def create_issue(req: IssueCreateReq, db: Session = Depends(get_db)):
    """
    Create a new issue. Accepts the AI-analyzed fields from the frontend
    (so we don't call Gemini twice). Falls back to calling AI if fields not provided.
    """
    # If AI fields not provided (e.g. user skipped preview), call Gemini now
    if not req.title or not req.category:
        ai_result = analyze_issue(req.original_description, req.image_base64)
        title = ai_result.short_title
        category = ai_result.category
        department = ai_result.department
        severity = ai_result.severity
        priority_level = ai_result.priority_level
        professional_description = ai_result.professional_description
        confidence_score = ai_result.confidence_score
        ai_summary = ai_result.summary
        ai_keywords = ",".join(ai_result.keywords)
        safety_flag = ai_result.safety_flag
    else:
        title = req.title
        category = req.category
        department = req.department or "General Services"
        severity = req.severity or "medium"
        priority_level = req.priority_level or "Medium"
        professional_description = req.professional_description or req.original_description
        confidence_score = req.confidence_score or 0.75
        ai_summary = professional_description
        ai_keywords = ""
        safety_flag = False

    # Generate ticket ID
    ticket_id = generate_ticket_id(db)

    # Create new issue
    new_issue = models.Issue(
        ticket_id=ticket_id,
        title=title,
        description=professional_description,
        original_description=req.original_description,
        professional_description=professional_description,
        category=category,
        department=department,
        assigned_department=department,
        severity=severity,
        priority_level=priority_level,
        status="Submitted",
        location_lat=req.location_lat,
        location_lng=req.location_lng,
        location_label=req.location_label,
        ai_summary=ai_summary,
        ai_keywords=ai_keywords,
        confidence_score=confidence_score,
    )

    # Initial priority score
    new_issue.priority_score = calculate_priority_score(
        report_count=1,
        severity=new_issue.severity,
        days_open=0,
        safety_flag=safety_flag,
        progress_updates=0
    )

    db.add(new_issue)
    db.commit()
    db.refresh(new_issue)

    # Store photo if provided
    if req.image_base64:
        photo = models.IssuePhoto(
            issue_id=new_issue.id,
            file_path=req.image_base64,
            photo_type="report",
            uploaded_by=req.citizen_id
        )
        db.add(photo)

    # Add initial report record
    report = models.IssueReport(issue_id=new_issue.id, citizen_id=req.citizen_id)
    db.add(report)

    # Initial status update (Submitted)
    initial_update = models.StatusUpdate(
        issue_id=new_issue.id,
        officer_id=0,  # system
        old_status="",
        new_status="Submitted",
        note="Issue submitted by citizen.",
        department=department,
    )
    db.add(initial_update)
    db.commit()

    return {"status": "created", "issue": issue_to_dict(new_issue, include_score_reasoning=True)}


@router.patch("/{issue_id}/status")
def update_status(issue_id: int, req: StatusUpdateReq, db: Session = Depends(get_db)):
    """Update issue status with optional completion evidence."""
    issue = db.query(models.Issue).filter(models.Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    old_status = issue.status
    issue.status = req.new_status

    if req.new_status == "Resolved":
        issue.resolved_at = datetime.now(timezone.utc).replace(tzinfo=None)
        if req.resolution_notes:
            issue.resolution_notes = req.resolution_notes
        if req.completion_photo_base64:
            issue.completion_photo_path = req.completion_photo_base64

    if req.department:
        issue.assigned_department = req.department

    update = models.StatusUpdate(
        issue_id=issue.id,
        officer_id=req.officer_id,
        old_status=old_status,
        new_status=req.new_status,
        note=req.note,
        department=req.department or issue.assigned_department,
        photo_path=req.completion_photo_base64,
    )
    db.add(update)

    # Recalculate priority
    days_open = (datetime.now(timezone.utc).replace(tzinfo=None) - issue.created_at).days if issue.created_at else 0
    issue.priority_score = calculate_priority_score(
        report_count=issue.report_count,
        severity=issue.severity,
        days_open=days_open,
        safety_flag=False,
        progress_updates=len(issue.status_updates) + 1
    )

    db.commit()

    # Re-fetch with fresh data
    db.refresh(issue)
    updates = (
        db.query(models.StatusUpdate)
        .filter(models.StatusUpdate.issue_id == issue.id)
        .order_by(models.StatusUpdate.created_at.asc())
        .all()
    )
    updates_list = [{
        "id": u.id,
        "old_status": u.old_status,
        "new_status": u.new_status,
        "note": u.note,
        "department": u.department,
        "photo_path": u.photo_path,
        "created_at": u.created_at.isoformat() if u.created_at else None,
    } for u in updates]

    return {"status": "updated", "issue": issue_to_dict(issue, include_score_reasoning=True), "updates": updates_list}


@router.post("/{issue_id}/upvote")
def upvote_issue(issue_id: int, citizen_id: int = 1, db: Session = Depends(get_db)):
    """Upvote / support an existing issue (also used for duplicate resolution)."""
    issue = db.query(models.Issue).filter(models.Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    existing = db.query(models.IssueReport).filter(
        models.IssueReport.issue_id == issue_id,
        models.IssueReport.citizen_id == citizen_id
    ).first()

    if existing:
        return {"status": "already_voted"}

    report = models.IssueReport(issue_id=issue.id, citizen_id=citizen_id)
    db.add(report)

    issue.report_count += 1
    days_open = (datetime.now(timezone.utc).replace(tzinfo=None) - issue.created_at).days if issue.created_at else 0
    issue.priority_score = calculate_priority_score(
        report_count=issue.report_count,
        severity=issue.severity,
        days_open=days_open,
        safety_flag=False,
        progress_updates=len(issue.status_updates)
    )
    db.commit()
    return {"status": "success", "new_score": issue.priority_score, "report_count": issue.report_count}


@router.post("/{issue_id}/support")
def support_issue(issue_id: int, citizen_id: int = 1, db: Session = Depends(get_db)):
    """Support an existing issue (alias for upvote, used in duplicate detection flow)."""
    return upvote_issue(issue_id=issue_id, citizen_id=citizen_id, db=db)

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone
import models

router = APIRouter()

def get_db():
    from main import SessionLocal
    if SessionLocal is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="Database connection is not available")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")
def get_analytics(db: Session = Depends(get_db)):
    total_open = db.query(models.Issue).filter(models.Issue.status != "Resolved").count()
    
    one_week_ago = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=7)
    resolved_this_week = db.query(models.Issue).filter(
        models.Issue.status == "Resolved",
        models.Issue.resolved_at >= one_week_ago
    ).count()
    
    critical_issues = db.query(models.Issue).filter(models.Issue.severity == "critical", models.Issue.status != "Resolved").count()
    
    # Calculate average resolution time
    resolved_issues = db.query(models.Issue).filter(models.Issue.status == "Resolved").all()
    avg_resolution_time = 0
    if resolved_issues:
        total_time = sum((iss.resolved_at - iss.created_at).days for iss in resolved_issues if iss.resolved_at)
        avg_resolution_time = total_time / len(resolved_issues)

    # Breakdown by category
    category_counts = db.query(models.Issue.category, func.count(models.Issue.id)).group_by(models.Issue.category).all()
    categories = [{"name": cat, "count": count} for cat, count in category_counts]
    
    return {
        "kpis": {
            "total_open": total_open,
            "resolved_this_week": resolved_this_week,
            "avg_resolution_time_days": round(avg_resolution_time, 1),
            "critical_issues": critical_issues
        },
        "categories": categories
    }

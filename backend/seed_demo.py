import os
from datetime import datetime, timedelta, timezone
import random

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from models import Base, User, Issue, IssueReport, StatusUpdate
from services.scorer import calculate_priority_score

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./community_hero.db")
# Only use check_same_thread for SQLite
connect_args = {"check_same_thread": False} if SQLALCHEMY_DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if seeded
    if db.query(User).count() > 0:
        print("Database already seeded. Dropping all and reseeding for fresh demo state.")
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        
    # Create Users
    citizens = [
        User(name="Ramesh Kumar", role="citizen", ward="Kothrud"),
        User(name="Priya Desai", role="citizen", ward="Aundh"),
        User(name="Amit Shah", role="citizen", ward="Shivajinagar")
    ]
    officers = [
        User(name="Officer Patil", role="stakeholder", ward="Central"),
        User(name="Engineer Sharma", role="stakeholder", ward="Central")
    ]
    
    db.add_all(citizens + officers)
    db.commit()
    
    citizen_ids = [c.id for c in citizens]
    officer_ids = [o.id for o in officers]
    
    categories = ["Road", "Water", "Electricity", "Sanitation"]
    severities = ["low", "medium", "high", "critical"]
    wards = {
        "Kothrud": (18.5074, 73.8197),
        "Aundh": (18.5602, 73.8031),
        "Shivajinagar": (18.5314, 73.8446)
    }
    
    sample_issues = [
        {"desc": "Deep pothole near the bus stop causing traffic slowdown", "cat": "Road", "sev": "high"},
        {"desc": "Water pipe burst leaking onto the main road", "cat": "Water", "sev": "critical"},
        {"desc": "Streetlight has been flickering for 3 days", "cat": "Electricity", "sev": "low"},
        {"desc": "Garbage overflowing from the community bin", "cat": "Sanitation", "sev": "medium"},
        {"desc": "Pavement damaged near school entrance", "cat": "Road", "sev": "medium"},
        {"desc": "No water supply since yesterday morning", "cat": "Water", "sev": "high"},
        {"desc": "Live wire hanging dangerously close to balcony", "cat": "Electricity", "sev": "critical"},
        {"desc": "Drainage blocked and overflowing after light rain", "cat": "Sanitation", "sev": "high"}
    ]
    
    statuses = ["Submitted", "Verified", "Assigned", "In Progress", "Resolved"]
    status_weights = [0.25, 0.15, 0.15, 0.20, 0.25] # Approximate distribution
    
    for i in range(25):
        ward_name = random.choice(list(wards.keys()))
        base_lat, base_lng = wards[ward_name]
        
        lat = base_lat + random.uniform(-0.01, 0.01)
        lng = base_lng + random.uniform(-0.01, 0.01)
        
        template = random.choice(sample_issues)
        status = random.choices(statuses, weights=status_weights)[0]
        
        days_ago = random.randint(1, 14)
        created_date = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=days_ago)
        resolved_date = created_date + timedelta(days=random.randint(1, 3)) if status == "Resolved" else None
        
        report_count = random.randint(1, 15)
        ticket_id = f"CH-2026-{i+1:04d}"
        
        issue = Issue(
            ticket_id=ticket_id,
            title=f"{template['cat']} Issue - {ward_name}",
            description=f"Refined AI report: {template['desc']}. Urgent municipal review requested.",
            original_description=template['desc'],
            professional_description=f"Refined AI report: {template['desc']}. Urgent municipal review requested.",
            category=template['cat'],
            department=f"{template['cat']} Dept",
            assigned_department=f"{template['cat']} Dept",
            severity=template['sev'],
            priority_level=template['sev'].capitalize(),
            status=status,
            report_count=report_count,
            location_lat=lat,
            location_lng=lng,
            location_label=f"{ward_name} Area",
            created_at=created_date,
            updated_at=datetime.now(timezone.utc).replace(tzinfo=None),
            resolved_at=resolved_date,
            ai_summary=f"AI Summary for {template['desc']}.",
            ai_keywords=f"{template['cat']},{ward_name},urgent",
            confidence_score=round(random.uniform(0.75, 0.95), 2),
            resolution_notes="Resolved in accordance with standard procedure." if status == "Resolved" else None
        )
        
        issue.priority_score = calculate_priority_score(
            report_count=report_count,
            severity=template['sev'],
            days_open=days_ago,
            safety_flag=(template['sev'] == "critical"),
            progress_updates=1 if status != "Submitted" else 0
        )
        
        db.add(issue)
        db.commit()
        db.refresh(issue)
        
        # Add random reports
        voters = random.sample(citizen_ids, k=min(report_count, len(citizen_ids)))
        for vid in voters:
            db.add(IssueReport(issue_id=issue.id, citizen_id=vid))
            
        # Add initial status update (Submitted)
        db.add(StatusUpdate(
            issue_id=issue.id,
            officer_id=0,  # system
            old_status="",
            new_status="Submitted",
            note="Issue submitted by citizen.",
            department=issue.assigned_department,
            created_at=created_date
        ))
        
        # Add status update if not Submitted
        if status != "Submitted":
            db.add(StatusUpdate(
                issue_id=issue.id,
                officer_id=random.choice(officer_ids),
                old_status="Submitted",
                new_status=status,
                note=f"Status updated to {status} by officer.",
                department=issue.assigned_department,
                created_at=created_date + timedelta(hours=random.randint(1, 24))
            ))
            
        db.commit()

    print("Successfully seeded 25 demographic issues, citizens, and stakeholders.")

if __name__ == "__main__":
    seed()

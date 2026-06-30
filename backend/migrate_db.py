"""
Database migration script: adds new columns to existing DB without dropping data.
Run once: python3 migrate_db.py
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "community_hero.db")

MIGRATIONS = [
    # Issues table — new columns
    "ALTER TABLE issues ADD COLUMN ticket_id TEXT",
    "ALTER TABLE issues ADD COLUMN original_description TEXT",
    "ALTER TABLE issues ADD COLUMN professional_description TEXT",
    "ALTER TABLE issues ADD COLUMN assigned_department TEXT",
    "ALTER TABLE issues ADD COLUMN priority_level TEXT DEFAULT 'Medium'",
    "ALTER TABLE issues ADD COLUMN confidence_score REAL DEFAULT 0.0",
    "ALTER TABLE issues ADD COLUMN completion_photo_path TEXT",
    "ALTER TABLE issues ADD COLUMN resolution_notes TEXT",
    # StatusUpdate table
    "ALTER TABLE status_updates ADD COLUMN department TEXT",
    # IssuePhoto table
    "ALTER TABLE issue_photos ADD COLUMN photo_type TEXT DEFAULT 'report'",
]

UPDATE_EXISTING = [
    # Backfill assigned_department from department
    "UPDATE issues SET assigned_department = department WHERE assigned_department IS NULL",
    # Backfill professional_description from description
    "UPDATE issues SET professional_description = description WHERE professional_description IS NULL",
    # Backfill original_description from description
    "UPDATE issues SET original_description = description WHERE original_description IS NULL",
    # Backfill priority_level from severity
    """UPDATE issues SET priority_level = CASE
        WHEN severity = 'critical' THEN 'Critical'
        WHEN severity = 'high' THEN 'High'
        WHEN severity = 'low' THEN 'Low'
        ELSE 'Medium'
    END WHERE priority_level IS NULL OR priority_level = 'Medium'""",
    # Generate ticket IDs for existing issues
    # (SQLite doesn't have ROW_NUMBER in older versions, but we can use rowid)
    """UPDATE issues SET ticket_id = 'CH-2026-' || printf('%04d', id)
       WHERE ticket_id IS NULL""",
    # Update status: map old → new lifecycle names
    "UPDATE issues SET status = 'Submitted' WHERE status = 'Open'",
    "UPDATE issues SET status = 'Verified' WHERE status = 'Acknowledged'",
    # Update status_updates too
    "UPDATE status_updates SET new_status = 'Submitted' WHERE new_status = 'Open'",
    "UPDATE status_updates SET old_status = 'Submitted' WHERE old_status = 'Open'",
    "UPDATE status_updates SET new_status = 'Verified' WHERE new_status = 'Acknowledged'",
    "UPDATE status_updates SET old_status = 'Verified' WHERE old_status = 'Acknowledged'",
    # Set confidence_score for existing issues
    "UPDATE issues SET confidence_score = 0.75 WHERE confidence_score = 0.0 OR confidence_score IS NULL",
]

def run_migrations():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    print(f"Running migrations on: {DB_PATH}")

    for sql in MIGRATIONS:
        try:
            cursor.execute(sql)
            print(f"  ✓ {sql[:60]}...")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e).lower():
                print(f"  ⏩ Already exists: {sql[:60]}...")
            else:
                print(f"  ✗ Error: {e} | SQL: {sql[:60]}")

    for sql in UPDATE_EXISTING:
        try:
            cursor.execute(sql)
            rows = cursor.rowcount
            print(f"  ✓ Updated {rows} rows: {sql[:60]}...")
        except sqlite3.OperationalError as e:
            print(f"  ✗ Error: {e} | SQL: {sql[:60]}")

    conn.commit()
    conn.close()
    print("\n✅ Migration complete!")

if __name__ == "__main__":
    run_migrations()

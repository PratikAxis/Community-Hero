import math
from typing import List, Optional
from models import Issue


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in meters between two GPS coordinates."""
    R = 6371000  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def calculate_similarity(issue: Issue, category: str, description: str = "") -> float:
    """
    Calculate a similarity score (0-100%) between a candidate issue and new report.
    Based on category match + keyword overlap.
    """
    score = 0.0

    # Category exact match = 60 points base
    if issue.category and issue.category.lower() == category.lower():
        score += 60.0

    # Keyword overlap if description provided
    if description and issue.ai_keywords:
        existing_keywords = set(k.lower().strip() for k in issue.ai_keywords.split(",") if k.strip())
        desc_words = set(description.lower().split())
        overlap = len(existing_keywords & desc_words)
        if existing_keywords:
            score += min(40.0, (overlap / len(existing_keywords)) * 40.0)
    else:
        # If no description, add remaining 40 based on same category
        if issue.category and issue.category.lower() == category.lower():
            score += 25.0

    return min(100.0, score)


def find_nearby_issues(
    session,
    lat: float,
    lng: float,
    category: str,
    description: str = "",
    radius_m: float = 300.0
) -> List[dict]:
    """
    Find all nearby open issues within radius_m meters.
    Returns list of dicts with issue data, distance, and similarity %.
    """
    # Query all non-resolved, non-duplicate issues in a broad lat/lng bounding box first
    open_issues = session.query(Issue).filter(
        Issue.status != "Resolved",
        Issue.is_duplicate == False
    ).all()

    results = []
    for issue in open_issues:
        if issue.location_lat is None or issue.location_lng is None:
            continue

        dist = haversine_distance(lat, lng, issue.location_lat, issue.location_lng)
        if dist <= radius_m:
            similarity = calculate_similarity(issue, category, description)
            if similarity >= 40.0:  # Only show if at least 40% similar
                results.append({
                    "id": issue.id,
                    "ticket_id": issue.ticket_id,
                    "title": issue.title,
                    "category": issue.category,
                    "status": issue.status,
                    "severity": issue.severity,
                    "distance_m": round(dist),
                    "similarity": round(similarity),
                    "report_count": issue.report_count,
                    "created_at": issue.created_at.isoformat() if issue.created_at else None,
                    "location_label": issue.location_label,
                    "photos": [p.file_path for p in issue.photos] if issue.photos else [],
                })

    # Sort by similarity descending
    results.sort(key=lambda x: x["similarity"], reverse=True)
    return results[:5]  # Return top 5


def find_duplicate(session, lat: float, lng: float, category: str, radius_m: float = 200.0) -> Optional[Issue]:
    """
    Find the single best duplicate match (for auto-merge in create flow).
    Returns the closest matching issue or None.
    """
    open_issues = session.query(Issue).filter(
        Issue.status.notin_(["Resolved"]),
        Issue.category == category,
        Issue.is_duplicate == False
    ).all()

    for issue in open_issues:
        if issue.location_lat and issue.location_lng:
            dist = haversine_distance(lat, lng, issue.location_lat, issue.location_lng)
            if dist <= radius_m:
                return issue

    return None

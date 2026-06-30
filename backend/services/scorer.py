from typing import List


def calculate_priority_score(
    report_count: int,
    severity: str,
    days_open: int,
    safety_flag: bool,
    progress_updates: int
) -> float:
    """Calculate a 0-100 priority score for an issue."""
    severity_weights = {
        "critical": 40,
        "high": 30,
        "medium": 20,
        "low": 10
    }
    severity_weight = severity_weights.get(severity.lower() if severity else "low", 10)

    score = (
        (report_count * 3)
        + severity_weight
        + (days_open * 2)
        + (15 if safety_flag else 0)
        - (progress_updates * 5)
    )

    return max(0.0, min(100.0, float(score)))


def get_score_reasoning(
    score: float,
    severity: str,
    safety_flag: bool,
    report_count: int,
    days_open: int
) -> List[str]:
    """
    Return human-readable bullet points explaining the priority score.
    """
    reasons = []

    severity_lower = (severity or "low").lower()

    # Severity reasoning
    if severity_lower == "critical":
        reasons.append("Critical severity — immediate municipal action required")
    elif severity_lower == "high":
        reasons.append("High severity — significant impact on public services")
    elif severity_lower == "medium":
        reasons.append("Medium severity — moderate community disruption")
    else:
        reasons.append("Low severity — minor inconvenience reported")

    # Safety flag
    if safety_flag:
        reasons.append("⚠️ High public safety risk identified")

    # Community impact
    if report_count >= 10:
        reasons.append(f"Heavy public usage area — {report_count} residents affected")
    elif report_count >= 5:
        reasons.append(f"Multiple residents impacted — {report_count} reports filed")
    elif report_count >= 2:
        reasons.append(f"{report_count} community members have reported this issue")

    # Age factor
    if days_open >= 14:
        reasons.append(f"Issue has been unresolved for {days_open} days — escalation warranted")
    elif days_open >= 7:
        reasons.append(f"Issue pending for {days_open} days without resolution")

    # Score-based infrastructure note
    if score >= 75:
        reasons.append("Major infrastructure damage with high community visibility")
    elif score >= 50:
        reasons.append("Moderate infrastructure concern requiring prompt attention")

    return reasons[:5]  # Return top 5 reasons


def get_priority_label(score: float) -> str:
    """Map numeric score to a priority label."""
    if score >= 75:
        return "Critical"
    elif score >= 50:
        return "High"
    elif score >= 25:
        return "Medium"
    return "Low"

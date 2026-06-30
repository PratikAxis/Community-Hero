import os
import json
import base64
import logging
from pydantic import BaseModel

logger = logging.getLogger("community-hero-api")

class ClassificationResult(BaseModel):
    category: str
    department: str
    severity: str
    keywords: list[str]
    short_title: str
    summary: str
    professional_description: str
    priority_level: str
    estimated_response_days: int
    safety_flag: bool = False
    confidence_score: float = 0.75


def _extract_json(text: str) -> dict:
    """Helper to extract JSON structure from LLM response text, bypassing code fences or extra text."""
    text_clean = text.strip()
    try:
        return json.loads(text_clean)
    except json.JSONDecodeError:
        pass

    # Find the bounds of the JSON object
    start = text_clean.find("{")
    end = text_clean.rfind("}")
    if start != -1 and end != -1:
        json_str = text_clean[start:end+1]
        try:
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            logger.error(f"Failed parsing extracted JSON block: {json_str}. Error: {e}")
            
    raise ValueError("No valid JSON structure found in LLM response")


def analyze_issue(description: str, image_base64: str = None, image_mime: str = "image/jpeg") -> ClassificationResult:
    """
    Analyze a civic complaint using Gemini 2.0 Flash Lite (google-genai SDK).
    Falls back gracefully if no API key is available, on rate limit limits, or on any error.
    """
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        logger.warning("GEMINI_API_KEY is not set. Using fallback classification result.")
        return _fallback_result(description)

    try:
        from google import genai
        from google.genai import types
        from google.genai.errors import APIError

        client = genai.Client(api_key=api_key)

        prompt = f"""You are an expert municipal complaint classifier. Analyze the civic issue and return ONLY valid JSON (no markdown, no extra text, no code fences).

Return exactly this JSON structure:
{{
  "category": "<one of: Road, Water, Electricity, Sanitation, Public Safety, Environment, Other>",
  "department": "<responsible municipal department full name>",
  "severity": "<one of: low, medium, high, critical>",
  "priority_level": "<one of: Low, Medium, High, Critical>",
  "keywords": ["<tag1>", "<tag2>", "<tag3>"],
  "short_title": "<6-8 word issue title>",
  "summary": "<2-sentence plain English summary>",
  "professional_description": "<formal 3-5 sentence professional complaint suitable for official municipal records, written in third person>",
  "estimated_response_days": <integer between 1 and 30>,
  "safety_flag": <true or false>,
  "confidence_score": <float between 0.0 and 1.0>
}}

Civic complaint to analyze: {description or "Analyze the issue shown in the image."}"""

        contents = []

        # Add image if provided
        if image_base64:
            try:
                # Basic validation of base64
                image_bytes = base64.b64decode(image_base64)
                contents.append(types.Part.from_bytes(data=image_bytes, mime_type=image_mime))
            except Exception as img_err:
                logger.error(f"Failed to process image attachment: {img_err}")
                # Don't fail the entire request, just process the text if possible

        contents.append(prompt)

        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=contents,
        )

        response_text = response.text
        if not response_text:
            raise ValueError("Empty response received from Gemini API")

        data = _extract_json(response_text)

        # Validate fields against expected domains
        category = data.get("category", "Other")
        if category not in ["Road", "Water", "Electricity", "Sanitation", "Public Safety", "Environment", "Other"]:
            category = "Other"

        severity = str(data.get("severity", "medium")).lower()
        if severity not in ["low", "medium", "high", "critical"]:
            severity = "medium"

        priority_level = str(data.get("priority_level", "Medium")).capitalize()
        if priority_level not in ["Low", "Medium", "High", "Critical"]:
            priority_level = "Medium"

        return ClassificationResult(
            category=category,
            department=data.get("department", "General Services"),
            severity=severity,
            priority_level=priority_level,
            keywords=data.get("keywords", []),
            short_title=data.get("short_title", "Reported Issue"),
            summary=data.get("summary", "Issue requires review."),
            professional_description=data.get("professional_description", description or "No description provided."),
            estimated_response_days=int(data.get("estimated_response_days", 5)),
            safety_flag=bool(data.get("safety_flag", False)),
            confidence_score=float(data.get("confidence_score", 0.75)),
        )

    except APIError as api_err:
        logger.error(f"Gemini API Error (status {api_err.code}): {api_err.message}. Falling back.")
        return _fallback_result(description)
    except Exception as e:
        logger.error(f"Unexpected error in Gemini AI Classification: {e}. Falling back.")
        return _fallback_result(description)


def _fallback_result(description: str) -> ClassificationResult:
    """Return a best-effort result when AI is unavailable."""
    desc_str = description or "No description provided."
    title = desc_str[:60] + ("..." if len(desc_str) > 60 else "")
    return ClassificationResult(
        category="Other",
        department="General Services",
        severity="medium",
        priority_level="Medium",
        keywords=["manual-review", "unclassified"],
        short_title=title,
        summary=desc_str[:200],
        professional_description=(
            f"The citizen has reported the following issue: {desc_str}. "
            "This complaint has been submitted for manual review by the appropriate department. "
            "Please assess and assign to the relevant team for follow-up."
        ),
        estimated_response_days=5,
        safety_flag=False,
        confidence_score=0.5,
    )

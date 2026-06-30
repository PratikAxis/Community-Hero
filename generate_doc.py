import os

markdown_content = """# Community Hero

**One-line Project Description**: An AI-powered civic issue reporting and management platform to bridge the gap between citizens and municipal authorities.
**Version**: 1.0.0
**Date**: June 29, 2026
**Authors**: Pratik (and Team)

---

## 2. Executive Summary

**What problem does this project solve?**
Citizens frequently face hurdles when reporting civic issues like broken streetlights, potholes, and water leaks. Traditional methods are slow, opaque, and result in duplicate complaints and slow resolution times. Municipal authorities struggle to prioritize the sheer volume of unstructured reports effectively. Community Hero solves this by providing an AI-driven, centralized platform that standardizes issue reporting, automatically detects duplicates, and assigns a data-driven priority score.

**Why is it needed?**
Without an intelligent triage system, critical infrastructure issues may go unnoticed while minor complaints overwhelm the authorities. Community Hero ensures critical issues are highlighted immediately, resources are optimized, and citizens receive transparent updates.

**Who are the target users?**
1. **Citizens**: To report civic issues, track progress, and support existing complaints.
2. **Municipal Officers/Authorities**: To manage, assign, and update the status of civic issues based on priority.

**What value does it provide?**
For citizens, it provides a seamless, transparent, and easy-to-use reporting tool. For authorities, it provides an intelligent dashboard that automatically categorizes, deduplicates, and prioritizes issues, drastically reducing manual triage time and improving public satisfaction.

---

## 3. Problem Statement

**Real-world problem addressed**: 
Urban infrastructure maintenance suffers due to inefficient reporting channels and the inability of authorities to manually sort and prioritize thousands of daily citizen complaints. 

**Existing challenges**:
- Citizens submit poorly described or incomplete complaints.
- Rampant duplicate reports for the same issue (e.g., a pothole on Main St. reported by 10 different people).
- Lack of transparency in the resolution lifecycle.
- Inefficient allocation of municipal resources due to the absence of a standardized severity scoring system.

**How this project improves the process**:
Community Hero employs Google's Gemini AI to automatically process raw citizen complaints into structured, professional reports. It flags duplicates geographically and categorically, calculates priority scores based on severity, age, and community impact, and visualizes everything for municipal officers in a streamlined queue.

---

## 4. Solution Overview

Community Hero is a full-stack web application designed for civic engagement and issue management. 

**Overall Workflow**:
1. A citizen reports an issue (with text and optionally an image).
2. The AI intercepts the raw report, extracts key data (category, department, severity), and rewrites it professionally.
3. The system checks for nearby duplicates. If found, the citizen can simply "upvote" the existing issue.
4. The issue is assigned a dynamic priority score and routed to the Officer Queue.
5. Officers review the queue, update the status (Submitted $\\rightarrow$ In Progress $\\rightarrow$ Resolved), and attach completion evidence.
6. Citizens track the timeline of their report.

**High-level Architecture**:
The system uses a React (Vite) frontend with TailwindCSS, connecting to a FastAPI (Python) backend backed by an SQLite database. It integrates with Google Gemini 2.0 Flash Lite to handle natural language processing and computer vision tasks (analyzing images of complaints).

**Main Modules**:
- Citizen Reporting Wizard (AI-assisted)
- Duplicate Detection System
- Priority Scoring Engine
- Officer Queue Management & Dashboard
- Issue Timeline & Transparency Tracker

---

## 5. Project Objectives

**Business Objectives**:
- Reduce the time spent on manual complaint triaging by 80%.
- Decrease duplicate ticket creation by consolidating identical reports.
- Improve civic satisfaction through real-time transparency.
- Optimize municipal resource allocation by surfacing critical issues immediately.

**Technical Objectives**:
- Implement an AI-powered pipeline to structure unstructured data.
- Build a responsive, mobile-first frontend using React and Tailwind.
- Develop a high-performance backend API using FastAPI.
- Create a dynamic scoring algorithm combining AI severity, time decay, and community impact.

---

## 6. Feature Overview

| Feature | Purpose | User | How it Works | Current Status |
| :--- | :--- | :--- | :--- | :--- |
| **AI Issue Refinement** | Standardizes unstructured complaints. | Citizen | Uses Gemini to rewrite descriptions, assign categories, and gauge severity. | Implemented |
| **Duplicate Detection** | Prevents DB clutter and consolidates reports. | Citizen / System | Geolocation and category matching checks if an issue exists within a 300m radius. | Implemented |
| **Priority Scoring** | Ranks issues for officers. | Officer | Algorithm combines severity, days open, report count, and safety flags into a 0-100 score. | Implemented |
| **Lifecycle Tracker** | Provides transparency. | Citizen | Visual timeline showing status updates (Submitted, In Progress, Resolved) with evidence. | Implemented |
| **Officer Dashboard** | Manages civic issues. | Officer | Sortable table/queue for officers to view, assign, and resolve tickets. | Implemented |
| **Community Upvoting** | Demonstrates issue scale. | Citizen | Citizens can "support" existing issues, increasing the report count and priority score. | Implemented |

---

## 7. Complete System Architecture

**Frontend**: React 19, Vite, TailwindCSS, React Router, Leaflet (Maps).
**Backend**: FastAPI, Python 3.12, SQLAlchemy, Uvicorn.
**Database**: SQLite (Development/MVP), easily upgradable to PostgreSQL.
**External APIs**: Google Gemini API (via google-genai SDK).
**AI Integration**: Gemini 2.0 Flash Lite for multimodal classification (Text + Image).
**Storage**: Local storage / Base64 image encoding for MVP.
**Hosting**: Localhost for Development.

```mermaid
graph TD
    Citizen(Citizen Client) -->|Reports Issue| Frontend(React Frontend)
    Officer(Officer Client) -->|Manages Queue| Frontend
    Frontend -->|REST API| Backend(FastAPI Backend)
    Backend -->|CRUD Ops| DB[(SQLite Database)]
    Backend -->|Prompts + Images| Gemini(Google Gemini API)
    Gemini -->|Structured JSON| Backend
```

---

## 8. Project Folder Structure

```
community-hero/
├── backend/
│   ├── main.py                  # FastAPI application entry point
│   ├── models.py                # SQLAlchemy ORM models
│   ├── migrate_db.py            # Database migration scripts
│   ├── routes/
│   │   ├── auth.py              # Authentication endpoints
│   │   ├── issues.py            # Issue CRUD and reporting endpoints
│   │   └── analytics.py         # Dashboard analytics endpoints
│   └── services/
│       ├── ai_classifier.py     # Gemini AI integration logic
│       ├── deduplicator.py      # Geolocation-based duplicate detection
│       └── scorer.py            # Priority scoring algorithm
├── frontend/
│   ├── index.html
│   ├── package.json             # NPM dependencies
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   ├── vite.config.js           # Vite bundler configuration
│   └── src/
│       ├── App.jsx              # React routing setup
│       ├── components/          # Reusable UI components (Modals, Cards, UI elements)
│       ├── hooks/               # Custom React hooks
│       ├── lib/
│       │   └── api.js           # Axios API client wrapper
│       ├── pages/
│       │   ├── citizen/         # Citizen-facing views (Feed, ReportModal)
│       │   └── officer/         # Officer-facing views (Queue, Analytics)
│       └── styles/              # Additional CSS styling
```

---

## 9. Technology Stack

| Technology | Purpose | Reason for Selection | Version |
| :--- | :--- | :--- | :--- |
| **React** | Frontend UI | Component-based, fast, industry standard | 19.2.7 |
| **Vite** | Build Tool | Extremely fast HMR and optimized builds | 8.1.0 |
| **TailwindCSS** | Styling | Rapid UI development with utility classes | 3.4.19 |
| **FastAPI** | Backend API | High performance, auto-generates Swagger docs | 0.115.6 |
| **Python** | Backend Logic | Excellent data processing and AI SDK support | 3.12 |
| **SQLAlchemy** | ORM | Abstracts database operations seamlessly | 2.0.38 |
| **SQLite** | Database | Zero-config, file-based, perfect for MVPs | Built-in |
| **Google Gemini** | AI Engine | Fast multimodal analysis (text + images) | 2.0 Flash Lite |
| **Leaflet** | Maps | Open-source, lightweight mapping library | 1.9.4 |

---

## 10. Application Flow

**User Flow**:
1. User selects role (Citizen/Officer).
2. Citizen clicks "Report Issue" and enters details/photo.
3. System checks for duplicates nearby. If found, user is prompted to upvote.
4. If new, the AI processes the input and creates a formal ticket (e.g., CH-2026-0001).
5. The ticket appears on the Citizen Feed and the Officer Queue.
6. Officer views ticket, updates status, adds resolution photo.
7. Citizen views timeline and sees the issue is resolved.

```mermaid
sequenceDiagram
    participant Citizen
    participant System
    participant AI as Gemini AI
    participant Officer
    
    Citizen->>System: Submit raw issue (text + image)
    System->>System: Check geolocation for duplicates
    alt Duplicate Found
        System-->>Citizen: Show duplicate, ask to Upvote
        Citizen->>System: Upvotes issue
    else No Duplicate
        System->>AI: Send prompt + image
        AI-->>System: Return structured JSON (category, severity, etc.)
        System->>System: Calculate Priority Score
        System-->>Citizen: Confirm Issue Created
    end
    System->>Officer: Display in Officer Queue (Sorted by Priority)
    Officer->>System: Update Status (Resolved) + Photo
    System-->>Citizen: Update Timeline View
```

---

## 11. Module-wise Explanation

### 1. AI Classifier Module (`backend/services/ai_classifier.py`)
- **Purpose**: Transform raw citizen inputs into structured municipal data.
- **Inputs**: User description, Base64 Image.
- **Outputs**: JSON containing Category, Department, Severity, Priority Level, Professional Description.
- **Dependencies**: `google-genai`
- **Internal Workflow**: Constructs a strict JSON-enforced prompt, sends multimodal data to Gemini 2.0 Flash Lite, parses the result, and falls back to manual review if the API fails.

### 2. Scoring Engine (`backend/services/scorer.py`)
- **Purpose**: Dynamically rank issues to help officers prioritize.
- **Inputs**: Severity, Report Count, Days Open, Safety Flag, Progress Updates.
- **Outputs**: 0-100 float score and a human-readable reasoning list.
- **Internal Workflow**: Applies weights (e.g., Critical=40pts, each report=3pts) and deducts points if progress is being made.

### 3. Duplicate Detection (`backend/services/deduplicator.py`)
- **Purpose**: Prevent database clutter.
- **Inputs**: Latitude, Longitude, Category.
- **Outputs**: List of nearby existing issues.
- **Internal Workflow**: Uses a bounding box approximation (Haversine logic) to find issues of the same category within 300 meters.

### 4. Issue Router (`backend/routes/issues.py`)
- **Purpose**: Handle API requests related to issues.
- **Inputs**: HTTP Requests (GET, POST, PATCH).
- **Outputs**: JSON Responses.
- **Responsibilities**: Ticket ID generation, routing to AI/Scorer services, updating database records, handling upvotes and status updates.

---

## 12. Database Design

**Collections/Tables**:
1. **Users**: Stores citizen and stakeholder identities.
2. **Issues**: Central table. Stores ticket info, AI metadata, priority scores, locations.
3. **IssuePhotos**: Stores base64 images linked to issues.
4. **IssueReports**: Tracks which user reported/upvoted which issue.
5. **StatusUpdates**: Audit trail of timeline events.

**Relationships**:
- `Issue` 1:N `IssuePhotos`
- `Issue` 1:N `IssueReports`
- `Issue` 1:N `StatusUpdates`

```mermaid
erDiagram
    USERS ||--o{ ISSUE_REPORTS : files
    USERS ||--o{ ISSUE_PHOTOS : uploads
    ISSUES ||--o{ ISSUE_PHOTOS : contains
    ISSUES ||--o{ ISSUE_REPORTS : tracked_by
    ISSUES ||--o{ STATUS_UPDATES : has
    
    ISSUES {
        int id PK
        string ticket_id
        text original_description
        text professional_description
        string category
        float priority_score
        float location_lat
        float location_lng
        string status
    }
    
    STATUS_UPDATES {
        int id PK
        int issue_id FK
        string new_status
        text note
        datetime created_at
    }
```

---

## 13. API Documentation

| Endpoint | Method | Purpose | Response |
| :--- | :--- | :--- | :--- |
| `/api/issues/` | GET | Retrieve all issues (filterable, sortable). | List of Issue objects. |
| `/api/issues/` | POST | Create a new issue (triggers AI if needed). | Created Issue object. |
| `/api/issues/{id}` | GET | Get specific issue and its timeline. | Issue + Updates array. |
| `/api/issues/analyze` | POST | Dry-run Gemini AI analysis for preview. | Structured AI JSON. |
| `/api/issues/check-duplicates` | POST | Search for nearby issues. | List of candidates. |
| `/api/issues/{id}/status` | PATCH | Update issue status (Officer). | Updated Issue object. |
| `/api/issues/{id}/upvote` | POST | Support an existing issue. | New priority score. |

---

## 14. AI Integration

**How Gemini is used**:
Gemini 2.0 Flash Lite acts as an intelligent middleware. It takes noisy unstructured data (poorly written text, blurry images) and translates it into a strict schema.

**Prompt Flow**:
1. System receives text/image.
2. System injects data into a predefined prompt demanding strict JSON output.
3. Prompt includes enumerated types (e.g., categories must be exactly "Road", "Water", etc.).

**Error Handling & Fallback**:
If the API key is missing, or the model throws an error (e.g., rate limits, safety blocks), `_fallback_result()` kicks in. It assigns a "Medium" severity, flags it for manual review, and creates a generic professional description so the application never crashes.

---

## 15. Authentication Flow

*(Current MVP Scope)*
Currently, the system operates with mocked authentication suitable for a hackathon demo. 
- **User IDs** are hardcoded depending on the selected role (`citizen_id = 1`, `officer_id = 4`).
- **Future Scope**: Implementation of JWT (JSON Web Tokens) via FastAPI's `OAuth2PasswordBearer`, and robust session management in React via Context API or Redux.

---

## 16. State Management

**Frontend State Management**:
- **Local State**: Managed using standard React `useState` and `useReducer`.
- **Modals and Overlays**: Controlled via local booleans and passed down through props.
- **API Interactions**: Handled sequentially. For instance, the Report Wizard maintains form state across steps (Location $\\rightarrow$ Details $\\rightarrow$ Review) before making the final `POST /api/issues/` call.

---

## 17. UI/UX Design

**Design Philosophy**:
- **Citizen View**: Focuses on simplicity. Large buttons, step-by-step wizards, map interfaces, and clear status badges.
- **Officer View**: Focuses on data density and actionability. A sortable data grid, priority badges (Red for Critical, Green for Low), and quick action panels.

**Responsiveness**:
Built entirely with TailwindCSS, ensuring layouts stack appropriately on mobile devices (crucial for on-the-go citizens reporting issues from their phones).

---

## 18. Complete User Workflow

**Citizen Journey**:
1. Opens App $\\rightarrow$ Clicks "I am a Citizen".
2. Views feed of local issues. Clicks "Report Issue".
3. Pins location on Map.
4. Types "Big hole in road", uploads picture.
5. System warns: "Similar issue nearby". Citizen ignores, submits as new.
6. System shows AI preview: "Pothole on Main St. Category: Road. Severity: High."
7. Citizen confirms. Tracks progress on Dashboard.

**Authority Journey**:
1. Opens App $\\rightarrow$ Clicks "I am a Municipal Officer".
2. Sees Dashboard sorted by Priority Score.
3. Notices a "Critical" score ticket (Score: 85).
4. Opens Ticket, assigns a repair crew. Updates status to "In Progress".
5. Next day, crew finishes. Officer uploads completion photo, sets to "Resolved".

---

## 19. Error Handling

- **API Failures**: Axios interceptors in React catch 4xx/5xx errors and display UI toasts.
- **AI Failures**: Handled server-side with deterministic fallback functions.
- **Validation**: Pydantic models strictly validate all incoming API payloads, returning 422 Unprocessable Entity if data is malformed.

---

## 20. Security Considerations

**Current State**:
- CORS configured for local development (`allow_origins=["*"]`).
- Environment variables (`GEMINI_API_KEY`) used to protect secrets.
- SQL Injection protection inherent in SQLAlchemy ORM.

**Future Needs**:
- Enforce strict CORS policies in production.
- Implement Role-Based Access Control (RBAC).
- Rate-limit the `/analyze` endpoint to prevent API abuse and cost overruns.

---

## 21. Performance Optimizations

- **Vite Bundling**: Fast page loads via ES modules.
- **Database Indexing**: Indexes applied to `ticket_id`, `category`, and `is_duplicate` for fast querying.
- **Lazy AI Invocation**: The AI is only called once per report; results are cached in the database for all future reads.

---

## 22. Scalability Analysis

**100 Users (Current)**: SQLite + single FastAPI process is sufficient. Local image storage.
**10,000 Users**: Migrate to PostgreSQL. Implement Amazon S3 for image storage. Run FastAPI via Gunicorn with multiple Uvicorn workers.
**100,000 Users**: Implement Redis caching for the Issue Feed. Offload Gemini AI calls to a background task queue (Celery/RabbitMQ) so users don't wait for API responses.
**1 Million Users**: Microservice architecture. Separate the Reporting API from the Officer Analytics API. Geo-sharding database by city/municipality.

---

## 23. Future Enhancements

**Short-term**:
- User Authentication (JWT).
- Email / SMS notifications for status updates.

**Medium-term**:
- Native mobile apps (React Native) for offline reporting.
- Advanced clustering of duplicate issues on the map.

**Enterprise-scale**:
- Automated dispatch systems (routing tickets directly to contractor APIs).
- Predictive analytics (predicting infrastructure failures before they happen).

---

## 24. Deployment Architecture

**Development**: Local Uvicorn server (port 8000), Vite dev server (port 5173).
**Production (Recommended)**:
- Frontend: Hosted on Vercel or AWS Amplify.
- Backend: Dockerized FastAPI hosted on AWS ECS or Google Cloud Run.
- Database: Managed PostgreSQL (AWS RDS or Supabase).
- CI/CD: GitHub Actions for automated linting (`oxlint`), testing, and deployment.

---

## 25. Challenges & Design Decisions

**Decision**: Using SQLite for the Hackathon MVP.
**Trade-off**: Lacks native GIS/spatial features compared to PostGIS.
**Workaround**: Implemented manual Haversine distance calculations in Python (`deduplicator.py`) to simulate geographic bounding boxes.

**Decision**: Dual-step AI flow (`/analyze` then `/create`).
**Reasoning**: Allows citizens to review and override the AI's classification before committing to the database, ensuring higher data accuracy.

---

## 26. Known Limitations

- Geospatial queries are currently processed in memory/Python rather than at the database level, which will bottleneck with >10,000 active issues.
- Image storage is handled via Base64 strings in the database, which heavily bloats the DB size. Must transition to cloud blob storage (S3) for production.

---

## 27. Conclusion

Community Hero successfully bridges the gap between citizens and authorities. By intelligently triaging incoming reports using state-of-the-art multimodal AI, preventing duplicate data entry, and calculating objective priority scores, the platform proves that civic engagement can be modernized efficiently. The architecture is sound for MVP purposes and has a clear roadmap for enterprise scalability.
"""

with open("Documentation.md", "w", encoding="utf-8") as f:
    f.write(markdown_content)

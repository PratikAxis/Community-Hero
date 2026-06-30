# Community Hero Deployment Guide

This guide details the deployment procedure for the **Community Hero** platform, describing the configuration requirements for both the frontend (Vercel) and the backend (Google Cloud Run).

---

## 1. Environment Configurations

All components are configured to load settings dynamically from environment variables in production.

### Backend Configurations
Create a `.env` file in the `backend/` directory or inject these directly in your Cloud provider:
* `GEMINI_API_KEY` (Required): Your Google AI Studio API key used for complaint refinement and classification.
* `DATABASE_URL` (Optional): SQLAlchemy database connection string. Defaults to `sqlite:///./community_hero.db` if not specified. For PostgreSQL production deployment, use a URI starting with `postgresql://`.
* `PORT` (Optional): Port to bind the FastAPI server. Defaults to `8080` (standard for Google Cloud Run).
* `CORS_ORIGINS` (Optional): Comma-separated list of allowed CORS origins (e.g. `https://community-hero.vercel.app`). Defaults to `*` in development.
* `JWT_SECRET_KEY` (Optional): Key used to sign JWT authentication tokens. Set a secure random string in production.

### Frontend Configurations
Create a `.env` file in the `frontend/` directory during build time:
* `VITE_API_URL` (Required): The public HTTPS URL of your deployed backend (e.g., `https://community-hero-backend-xyz.a.run.app/api`).

---

## 2. Backend Deployment (Google Cloud Run)

The backend is fully containerized and conforms to Cloud Run requirements:
- Exposes port `8080` by default.
- Reads `PORT` dynamically.
- Automatically handles database connections and table creation on startup.

### Steps to Deploy via GCP CLI
1. Ensure the Google Cloud SDK is installed and authenticated.
2. Build and submit the container to Google Artifact Registry:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/community-hero-backend:latest ./backend
   ```
3. Deploy to Cloud Run:
   ```bash
   gcloud run deploy community-hero-backend \
     --image gcr.io/YOUR_PROJECT_ID/community-hero-backend:latest \
     --platform managed \
     --allow-unauthenticated \
     --region us-central1 \
     --set-env-vars "GEMINI_API_KEY=your_actual_key_here,CORS_ORIGINS=https://your-frontend-vercel-domain.vercel.app"
   ```

---

## 3. Frontend Deployment (Vercel)

The frontend is built using Vite and incorporates single-page routing.

### Steps to Deploy via Vercel Dashboard
1. Connect your Git repository containing the Community Hero codebase to Vercel.
2. Set the **Root Directory** option to `frontend`.
3. Set the **Build Command** to `npm run build`.
4. Set the **Output Directory** to `dist`.
5. Add the **Environment Variable**:
   * Name: `VITE_API_URL`
   * Value: `https://your-deployed-cloud-run-url.run.app/api`
6. Click **Deploy**. The `vercel.json` file in the frontend folder will automatically handle SPA client routing.

---

## 4. Database Setup & PostgreSQL Migration

By default, the backend utilizes SQLite, creating `community_hero.db` inside `/app` in the container. Because Cloud Run filesystems are ephemeral, using SQLite is recommended only for demo deployments.

### PostgreSQL Migration Path
To scale up to a persistent PostgreSQL database:
1. Deploy a PostgreSQL instance (e.g., Google Cloud SQL, Supabase, or AWS RDS).
2. Set the `DATABASE_URL` environment variable for your backend:
   ```env
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   ```
3. The SQLAlchemy connection engine will automatically switch from SQLite to PostgreSQL and initialize all database tables on start.

---

## 5. Security & Observability

- **API Fallback**: If the Gemini API rate limit is exceeded (HTTP 429) or authentication fails, the backend falls back to local heuristic/naive classification without failing user requests.
- **SQL Injection Prevention**: Database interactions use SQLAlchemy ORM parametrized queries, preventing SQL injection.
- **CORS Lockdowns**: Ensure `CORS_ORIGINS` is configured with your specific Vercel domain in production rather than defaulting to `*`.
- **Timezones**: Standardized to offset-naive UTC dates using `.replace(tzinfo=None)` to ensure 100% compatibility across SQLite and PostgreSQL.

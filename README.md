# Community Hero

Community Hero is an AI-powered community issue management platform designed to streamline civic reporting and resolution. It uses Claude's NLP and Vision models to automatically categorize, summarize, and prioritize issues reported by residents, creating an efficient, actionable queue for municipal officers.

![Screenshot Placeholder](screenshot.png)

## Features
- **Smart Reporting**: Describe an issue naturally or upload a photo, and AI handles the categorization and severity estimation.
- **Auto-Deduplication**: Automatically groups similar issues reported nearby to avoid cluttering the officer's queue.
- **Dynamic Priority Engine**: Calculates issue priority based on severity, age, safety flags, and community upvotes.
- **Prioritized Queue**: Municipal officers see the most critical issues first, sorted by the AI Priority Score.
- **Analytics Dashboard**: Track resolution rates, critical issues, and departmental load.

## Quick Setup

1. **Clone & Install Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

2. **Seed the Database**
```bash
python3 seed_demo.py
```

3. **Start the Backend**
```bash
uvicorn main:app --reload
```

4. **Install & Start Frontend**
```bash
cd ../frontend
npm install
npm run dev
```

## Demo Accounts
The system uses a mock auth for the hackathon demo. On the landing page:
- Click **"I'm a Resident"** to login as a Citizen.
- Click **"Municipal Officer"** to login as a Stakeholder.

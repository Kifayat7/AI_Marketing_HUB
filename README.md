# 🧠 AI Marketing Hub

> One Brain for All Channels — Plan, Generate, Publish, Analyse, and Optimise campaigns from a single dashboard.

---

## 🚀 Features

| Layer | What it does |
|---|---|
| **Campaign Strategy** | AI generates marketing calendar, audience segments, content themes |
| **Content Generation** | AI writes social posts, emails, SMS with A/B variations |
| **Publishing (Simulated)** | Schedule posts across channels; auto-publish via background scheduler |
| **Analytics** | Track reach, engagement, conversions; AI recommends next actions |
| **AI Correspondence** | Auto-reply to messages, FAQ handling, escalate complex queries |

---

## 🛠 Setup

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt

# Optional: Set your Anthropic API key for real AI responses
export ANTHROPIC_API_KEY=your_key_here

# Start server
python main.py
# → http://localhost:8000
# → http://localhost:8000/docs  (Swagger UI)
```

### Frontend (React)

```bash
cd frontend
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:8000" > .env

npm start
# → http://localhost:3000
```

---

## 🗂 Project Structure

```
ai-marketing-hub/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── database.py      # SQLite/PostgreSQL setup
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── auth.py          # JWT authentication
│   ├── ai_engine.py     # AI strategy, content, messaging
│   ├── scheduler.py     # APScheduler for auto-publishing
│   └── requirements.txt
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.js           # Router & auth state
        ├── api.js           # Axios API client
        └── pages/
            ├── Login.js     # Auth (login + register)
            ├── Dashboard.js # Overview + KPIs + sidebar
            ├── Campaign.js  # Campaign CRUD + AI strategy
            ├── Content.js   # Content gen + calendar + posts
            ├── Analytics.js # Metrics tracking + recommendations
            └── Messages.js  # AI correspondence center
```

---

## 🤖 AI Engine

The `ai_engine.py` uses **Claude (Anthropic)** when an API key is provided, with smart fallbacks for demo mode:

- **Strategy Generator** → campaign theme, content pillars, posting schedule, KPIs
- **Content Generator** → channel-specific posts with hashtags, CTA, best-time suggestions, A/B variants
- **Calendar Generator** → week-by-week content calendar with themes and goals
- **Message Handler** → FAQ auto-responses, escalation detection for angry/complex messages

### FAQ Keywords (auto-handled)
`price`, `hours`, `refund`, `shipping`, `contact`, `discount`

### Escalation Triggers
Messages containing: `angry`, `lawsuit`, `fraud`, `scam`, `cancel everything`, etc.

---

## 🔐 Authentication

- JWT-based auth (24h token expiry)
- All routes protected — register → login → use the app
- Tokens stored in localStorage

---

## 📡 API Reference

Full Swagger docs available at `http://localhost:8000/docs` when the backend is running.

Key endpoints:
- `POST /auth/register` — Create account
- `POST /auth/login` — Get JWT token
- `GET/POST /campaigns` — Campaign management
- `GET/POST /posts` — Content scheduling
- `POST /ai/strategy` — Generate campaign strategy
- `POST /ai/content` — Generate channel content
- `POST /ai/calendar` — Generate marketing calendar
- `GET /analytics/overview` — Dashboard metrics
- `POST /messages/incoming` — Process & auto-reply to messages

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, SQLAlchemy, SQLite, APScheduler |
| AI | Anthropic Claude API (with fallbacks) |
| Auth | JWT (python-jose), bcrypt |
| Frontend | React 18, React Router v6, Axios |
| Styling | Tailwind CSS |

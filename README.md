# SolarSense AI

> Smart solar energy monitoring and management platform for homes and small businesses.

## Purpose

SolarSense AI helps users monitor, analyze, and optimize their solar energy systems in real time. It transforms raw battery readings and energy usage data into actionable insights — from battery health tracking and depletion forecasts to smart recommendations that reduce waste and extend system lifespan. The platform is built for off-grid and semi-grid households, starting with a focus on the Kenyan market, with bilingual (English / Swahili) support and voice accessibility.

---

## Key Features

- **Live Battery Monitoring** — Track charge level, voltage, temperature, health, and risk status with visual gauges.
- **Energy Usage & Generation Tracking** — Log daily consumption by appliance (lighting, fridge, phone, TV, pump, other) and compare against solar generation.
- **AI-Powered Predictions** — Forecast battery depletion hours and solar generation using weather context and historical data.
- **Smart Alerts** — Receive in-app notifications for low battery, poor forecast, health deterioration, and more.
- **Analytics & Reports** — Interactive charts (battery trends, energy balance, appliance breakdown) with CSV export and printable reports.
- **System Configuration** — Customize battery capacity, solar panels, inverter specs, location, and notification preferences.
- **Admin Panel** — Manage users, roles, and system-wide statistics.
- **User Profiles** — View account details (email, role, join date) from the `/profile` page.
- **AI Chat Assistant** — Ask questions about battery status, energy saving tips, solar forecasts, and maintenance advice.
- **Voice Assistant** — Browser-native speech commands for hands-free navigation (`Alt+V`).
- **Bilingual & Accessible** — Full English and Swahili translation, dark mode, high contrast, and adjustable font sizes.
- **Password Reset** — Forgot password flow with email-based reset tokens.
- **Offline-friendly UX** — Instant toggle between pages, hover-to-speak support, and responsive mobile layout.

---

## Tech Stack

### Frontend
| Layer | Technology |
|-------|-----------|
| Framework | React 18 (Vite) |
| Styling | Tailwind CSS 3 (class-based dark mode) |
| State / Data | React Query (TanStack), React Router 6 |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| AI Chat | React Markdown + Groq (LLaMA 3.3) |
| Voice | Web Speech API |

### Backend
| Layer | Technology |
|-------|-----------|
| Framework | Flask |
| ASGI | Uvicorn + asgiref |
| ORM | SQLAlchemy (Flask-SQLAlchemy) |
| AI | Groq API (LLaMA 3.3 70B) |
| Weather | Open-Meteo API |
| Database | SQLite |

---

## Project Structure

```
solarsense-ai/
├── backend/
│   ├── main.py              # Flask app + blueprint registration
│   ├── database.py          # DB initialization
│   ├── models.py            # SQLAlchemy models
│   ├── auth.py              # JWT + password hashing helpers
│   ├── seed.py              # Database seeder (demo data)
│   └── routers/
│       ├── auth.py          # Login, register, me, forgot/reset password
│       ├── battery.py       # Battery CRUD
│       ├── energy.py        # Energy usage CRUD
│       ├── predictions.py   # AI predictions CRUD
│       ├── alerts.py        # Alerts, mark-read, clear
│       ├── config.py        # System settings
│       └── admin.py         # User management + stats
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx          # Router, auth provider, layout
│       ├── index.css        # Global styles + dark mode overrides
│       ├── api/
│       │   └── client.js    # HTTP client with auth headers
│       ├── lib/
│       │   ├── i18n.js      # Translation strings + risk color helpers
│       │   ├── demoData.js  # Demo data generator
│       │   └── utils.js
│       ├── hooks/
│       │   └── useVoiceAssistant.js
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Analytics.jsx
│       │   ├── Reports.jsx
│       │   ├── Alerts.jsx
│       │   ├── Settings.jsx
│       │   ├── Profile.jsx
│       │   ├── Admin.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── ForgotPassword.jsx
│       │   ├── ResetPassword.jsx
│       │   └── Onboarding.jsx      # First-time setup wizard
│       └── components/
│           ├── layout/      # AppLayout, Sidebar, TopBar
│           ├── dashboard/   # BatteryCard, EnergyCard, WeatherCard, AIPredictionCard
│           ├── forms/       # BatteryReadingForm, EnergyUsageForm
│           ├── chat/        # AIChatButton, AIChatPanel
│           └── voice/       # VoiceAssistantButton
├── backend/
│   └── solarsense.db        # SQLite database (runtime)
└── frontend/
    └── dist/                # Production build output
```

---

## Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/solarsense-ai.git
cd solarsense-ai
```

### 2. Set Up the Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `backend/` (optional, for JWT secret):
```
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GROQ_API_KEY=your-groq-api-key   # Optional: for AI features
```

Run the server:
```bash
uvicorn main:app --reload --port 8000
```
API available at `http://localhost:8000`

### 3. Seed the Database

```bash
python seed.py
```

This creates two demo users and populates sample battery readings, energy records, predictions, and alerts.

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@gmail.com` | `Admin@12345` |
| User | `user@gmail.com` | `User@12345` |

**Note:** Login and registration require a `@gmail.com` email address.

### 4. Set Up the Frontend

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/`:
```
VITE_API_URL=http://localhost:8000
VITE_GROQ_KEY=your-groq-api-key   # Optional: for AI chat
```

Run the dev server:
```bash
npm run dev
```
Frontend available at `http://localhost:5173`

### 5. Build for Production

```bash
cd frontend
npm run build
```

---

## Usage

1. Open `http://localhost:5173`
2. Click **Login as Admin** or **Login as User** on the login page, or enter demo credentials manually.
3. Browse **Dashboard** for a snapshot of battery, weather, energy, and AI predictions.
4. Use **Analytics** to view charts and generate new AI predictions.
5. Check **Reports** to filter data by 7 / 30 / 90 days and export CSV.
6. Review **Alerts** and mark them as read or clear all.
7. Head to **Settings** to update system specs, notifications, dark mode, font size, and language.
8. Visit **Profile** to view your account details.
9. Access **Admin** (admin role only) to manage users and view system stats.
10. Click the chat bubble (bottom-right) to ask the AI assistant anything about solar energy.
11. Press `Alt+V` to toggle the voice assistant for hands-free commands.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/forgot-password` | Request password reset link |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/battery/` | List battery readings |
| POST | `/api/battery/` | Create battery reading |
| POST | `/api/battery/bulk` | Bulk insert readings |
| GET | `/api/energy/` | List energy usage records |
| POST | `/api/energy/` | Create energy record |
| POST | `/api/energy/bulk` | Bulk insert records |
| GET | `/api/predictions/` | List AI predictions |
| POST | `/api/predictions/` | Create prediction |
| POST | `/api/predictions/bulk` | Bulk insert predictions |
| GET | `/api/alerts/` | List alerts |
| POST | `/api/alerts/` | Create alert |
| PATCH | `/api/alerts/{id}/read` | Mark alert as read |
| DELETE | `/api/alerts/clear` | Clear all alerts |
| POST | `/api/alerts/bulk` | Bulk insert alerts |
| GET | `/api/config/` | Get system config |
| PUT | `/api/config/` | Update system config |
| GET | `/api/admin/users` | List all users (admin) |
| PATCH | `/api/admin/users/{id}/role` | Toggle user role (admin) |
| GET | `/api/admin/stats` | System-wide stats (admin) |

---

## Environment Variables

### Backend (`.env`)
| Variable | Required | Description |
|----------|----------|-------------|
| `SECRET_KEY` | Yes | JWT signing secret |
| `ALGORITHM` | No | JWT algorithm (default: `HS256`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Token expiry (default: `60`) |
| `GROQ_API_KEY` | No | Enables AI predictions and chat |

### Frontend (`.env`)
| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Yes | Backend base URL |
| `VITE_GROQ_KEY` | No | Enables AI chat & predictions |

---

## Roadmap

- [ ] Predictive maintenance scheduling
- [ ] SMS / WhatsApp alert delivery
- [ ] Multi-user household support
- [ ] Historical PDF report generation
- [ ] Push notifications
- [ ] Solar panel efficiency estimator
- [ ] Mobile app (React Native)

---

## License

MIT

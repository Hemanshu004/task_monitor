# TeamFlow

A production-ready SaaS task management platform with team collaboration, real-time Kanban boards, and secure authentication.

![TeamFlow Dashboard](https://via.placeholder.com/800x400/1a1a2e/7c3aed?text=TeamFlow+Dashboard)

## 🌐 Live Demo

| Service | URL |
|---------|-----|
| **Frontend** | `https://teamflow.vercel.app` |
| **Backend API** | `https://teamflow-api.onrender.com` |
| **Health Check** | `https://teamflow-api.onrender.com/health` |

> ⚠️ Update these URLs after deployment

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18
- **Framework**: Express.js
- **Database**: PostgreSQL 15
- **Cache/Queue**: Redis + BullMQ
- **Auth**: JWT (JSON Web Tokens)
- **Container**: Docker

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Custom CSS (Dark Theme)

---

## 📐 Architecture

```
┌─────────────────┐      ┌─────────────────┐
│   Vercel CDN    │      │  Render / AWS   │
│   (Frontend)    │─────▶│   (Backend)     │
└─────────────────┘      └────────┬────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
               ┌────▼────┐  ┌─────▼────┐  ┌─────▼────┐
               │ Postgres│  │  Redis   │  │  BullMQ  │
               │   (DB)  │  │ (Cache)  │  │ (Jobs)   │
               └─────────┘  └──────────┘  └──────────┘
```

---

## 🔐 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as PostgreSQL

    U->>F: Enter email/password
    F->>B: POST /api/auth/login
    B->>DB: Verify credentials
    DB-->>B: User data
    B->>B: Generate JWT
    B-->>F: { token, user }
    F->>F: Store token in localStorage
    F-->>U: Redirect to Dashboard
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create new user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get current user (protected) |

### Teams
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teams` | List user's teams |
| POST | `/api/teams` | Create new team |
| GET | `/api/teams/:id` | Get team details |
| PUT | `/api/teams/:id` | Update team |
| DELETE | `/api/teams/:id` | Delete team |
| POST | `/api/teams/:id/members` | Add team member |
| DELETE | `/api/teams/:id/members/:userId` | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (with filters) |
| POST | `/api/tasks` | Create new task |
| GET | `/api/tasks/:id` | Get task details |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete task |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Quick Start (Docker)

```bash
# Clone the repository
git clone https://github.com/yourusername/teamflow.git
cd teamflow

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

Access:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health: http://localhost:5000/health

### Manual Setup

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## ☁️ Deployment

### Backend (Render)

1. Create a new **Web Service** on Render
2. Connect your GitHub repository
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
4. Add **PostgreSQL** database (Render addon)
5. Set environment variables:
   ```
   DATABASE_URL=<from Render PostgreSQL>
   JWT_SECRET=<generate-secure-secret>
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=https://your-frontend.vercel.app
   NODE_ENV=production
   ```

### Frontend (Vercel)

1. Import project on Vercel
2. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
3. Set environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```
4. Deploy

---

## ✅ Post-Deployment Checklist

- [ ] User can sign up
- [ ] User can log in
- [ ] Create team works
- [ ] Create task works
- [ ] Change task status works
- [ ] Page refresh maintains auth
- [ ] `/health` endpoint returns `{ "status": "ok" }`
- [ ] App handles bad input gracefully

---

## 📁 Project Structure

```
teamflow/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth middleware
│   │   ├── db/              # Database pool & schema
│   │   ├── app.js           # Express app
│   │   └── server.js        # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # Reusable UI
│   │   ├── context/         # Auth context
│   │   ├── pages/           # Route pages
│   │   ├── App.jsx          # Root component
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── nginx.conf
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🎯 Interview Talking Points

> "I built and deployed a full-stack SaaS application featuring JWT authentication, team collaboration, task management with Kanban workflows, and background job processing. The frontend is a React SPA deployed on Vercel, while the backend runs on a containerized Node.js API with PostgreSQL and Redis, deployed on a managed cloud platform."

Key highlights:
- **Production-grade architecture** with proper separation of concerns
- **Secure authentication** with JWT and password hashing
- **Database design** with proper relationships and indexes
- **Docker containerization** for consistent environments
- **Cloud deployment** with managed database services
- **Modern UI/UX** with responsive Kanban board

---

## 📄 License

MIT

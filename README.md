# 🚀 TaskFlow — Enterprise Task & Collaboration Platform

A full-stack task management system built with **Java Spring Boot**, **React TypeScript**, **PostgreSQL**, and **Redis**.

![TaskFlow](https://img.shields.io/badge/version-1.0.0-blue) ![Java](https://img.shields.io/badge/Java-17-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green) ![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)

---

## ✨ Features

- **JWT Authentication** — Secure login/register with access + refresh token rotation
- **Project Management** — Create projects with color coding, key prefixes, and team members
- **Kanban Boards** — Drag-and-drop task management with column WIP limits
- **Task Tracking** — Priority levels, due dates, story points, labels, subtasks
- **Comments** — Real-time threaded comments on tasks
- **Redis Caching** — Optimized API response times under concurrent load
- **Role-Based Access** — USER / MANAGER / ADMIN roles
- **Docker Ready** — Full containerized deployment with Docker Compose

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2 |
| Frontend | React 18, TypeScript, Vite |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Auth | JWT (access + refresh tokens) |
| UI | Tailwind CSS, @hello-pangea/dnd |
| State | Zustand, React Query |
| Containers | Docker, Docker Compose |

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Java 17 (for local backend dev)
- Node.js 20 (for local frontend dev)

### With Docker (Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/enterprise-task-platform.git
cd enterprise-task-platform

# 2. Copy environment file
cp .env.example .env
# Edit .env with your settings

# 3. Start all services
docker compose up -d

# 4. Access the app
open http://localhost:3000
```

### Local Development

**Backend:**
```bash
cd backend

# Start PostgreSQL and Redis (via Docker)
docker compose up postgres redis -d

# Run Spring Boot
./mvnw spring-boot:run
# API available at: http://localhost:8080/api
```

**Frontend:**
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# App available at: http://localhost:3000
```

---

## 📁 Project Structure

```
enterprise-task-platform/
├── backend/                        # Spring Boot API
│   ├── src/main/java/com/taskplatform/
│   │   ├── config/                 # SecurityConfig, RedisConfig
│   │   ├── controller/             # REST controllers
│   │   ├── dto/                    # Request/Response DTOs
│   │   ├── entity/                 # JPA entities
│   │   ├── exception/              # Custom exceptions + global handler
│   │   ├── repository/             # Spring Data JPA repositories
│   │   ├── security/               # JWT filter, UserDetailsService
│   │   └── service/                # Business logic
│   ├── src/main/resources/
│   │   └── application.yml         # App configuration
│   └── Dockerfile
│
├── frontend/                       # React TypeScript app
│   ├── src/
│   │   ├── api/                    # Axios client + service functions
│   │   ├── components/             # Reusable UI components
│   │   │   ├── layout/             # Sidebar, Layout
│   │   │   └── task/               # TaskModal
│   │   ├── context/                # Zustand auth store
│   │   ├── pages/                  # Page components
│   │   └── types/                  # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml              # Full stack orchestration
├── .env.example                    # Environment template
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with credentials |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (invalidate refresh token) |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/members` | Add team member |

### Boards & Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/boards/project/:id` | Get boards by project |
| POST | `/api/boards/columns` | Create column |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id/move` | Move task (drag-drop) |
| GET | `/api/tasks/my-tasks` | Get assigned tasks |

---

## ⚙️ Configuration

Key environment variables in `.env`:

```env
DB_USER=postgres
DB_PASSWORD=your_secure_password
JWT_SECRET=your_64char_hex_secret
JWT_EXPIRATION=86400000         # 24 hours (ms)
JWT_REFRESH_EXPIRATION=604800000 # 7 days (ms)
```

Generate a secure JWT secret:
```bash
openssl rand -hex 32
```

---

## 🏛️ Architecture

```
┌──────────────────────────────────────────┐
│             React Frontend (Vite)         │
│    Tailwind CSS · Zustand · React Query   │
└────────────────────┬─────────────────────┘
                     │ HTTP / REST
┌────────────────────▼─────────────────────┐
│           Spring Boot Backend             │
│  JWT Filter → Controllers → Services     │
├──────────────────┬───────────────────────┤
│   PostgreSQL     │        Redis           │
│  (Persistence)   │  (Response Cache)      │
└──────────────────┴───────────────────────┘
```

---

## 🧪 Running Tests

```bash
cd backend
./mvnw test
```

---

## 📝 License

MIT License — free to use for personal and commercial projects.

# AI Project Submission Portal

A SaaS platform for engineering teams to submit structured AI project proposals with a guided wizard and multi-stage review workflow.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui |
| **Backend** | Python FastAPI + SQLAlchemy + Pydantic |
| **Database** | SQLite (dev) → PostgreSQL (prod) |

## Project Structure

```
ai-project-portal/
├── frontend/                 # Next.js app
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   ├── components/       # React components
│   │   │   ├── ui/           # shadcn/ui components
│   │   │   ├── layout/       # Sidebar, Header
│   │   │   ├── projects/     # Project components
│   │   │   │   └── wizard/   # 6-step wizard forms
│   │   │   └── dashboard/    # Dashboard widgets
│   │   ├── hooks/            # React Query hooks
│   │   ├── lib/              # Utilities & API client
│   │   └── types/            # TypeScript types
│   └── package.json
│
├── backend/                  # FastAPI app
│   ├── app/
│   │   ├── main.py           # FastAPI entry point
│   │   ├── config.py         # Settings
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── routers/          # API routes
│   │   └── services/         # Business logic
│   ├── requirements.txt
│   └── alembic/              # DB migrations
│
└── README.md
```

## Quick Start

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000 with Swagger docs at http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

The frontend will be available at http://localhost:3000

## Features

### Project Wizard (6-Step Guided Form)

1. **Overview** - Problem statement, proposed solution, target integration, business justification
2. **Objectives** - Categorized objectives with success metrics and priority levels
3. **Key Components** - AI framework, LLM provider, plugins, and data sources
4. **Data Flow** - System prompt, interaction flow, plugin invocations
5. **Security & Governance** - Authentication, data privacy, audit trails, model validation
6. **Architecture Diagrams** - Upload and describe architecture diagrams

### Multi-Stage Review Workflow

```
DRAFT → SUBMITTED → TECHNICAL_REVIEW → SECURITY_REVIEW → APPROVED
                 ↓                   ↓                  ↓
              REJECTED         CHANGES_REQUESTED     REJECTED
```

- **Submit for Review** - Send completed proposals for review
- **Technical Review** - Evaluate technical architecture and implementation
- **Security Review** - Assess security and compliance requirements
- **Comments** - Add inline comments on sections
- **Approve/Reject** - Final decision with feedback

### Dashboard

- Project statistics (drafts, in review, approved, rejected)
- Recent activity feed
- Quick access to projects

### Teams

- Create and manage teams
- Associate projects with teams
- Team member management (OWNER, ADMIN, REVIEWER, MEMBER)

## API Endpoints

### Projects
- `GET /api/projects` - List all projects (with filters)
- `POST /api/projects` - Create new project
- `GET /api/projects/{id}` - Get project with sections
- `PATCH /api/projects/{id}` - Update project metadata
- `DELETE /api/projects/{id}` - Delete project (draft only)

### Sections
- `GET /api/projects/{id}/sections` - Get all sections
- `PUT /api/projects/{id}/sections/{type}` - Create/update section

### Workflow
- `POST /api/projects/{id}/submit` - Submit for review
- `POST /api/projects/{id}/move-to-technical` - Move to technical review
- `POST /api/projects/{id}/move-to-security` - Move to security review
- `POST /api/projects/{id}/approve` - Approve project
- `POST /api/projects/{id}/request-changes` - Request changes
- `POST /api/projects/{id}/reject` - Reject project
- `GET /api/projects/{id}/history` - Get status history

### Comments
- `GET /api/projects/{id}/comments` - List comments
- `POST /api/projects/{id}/comments` - Add comment
- `PATCH /api/projects/{id}/comments/{cid}` - Edit comment
- `POST /api/projects/{id}/comments/{cid}/resolve` - Resolve comment

### Teams
- `GET /api/teams` - List teams
- `POST /api/teams` - Create team
- `GET /api/teams/{id}` - Get team details
- `GET /api/teams/{id}/projects` - Get team's projects

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/recent` - Get recent activity

## Frontend Pages

| Route | Purpose |
|-------|---------|
| `/` | Dashboard with stats and recent projects |
| `/projects` | Project list with filtering |
| `/projects/new` | Create new project |
| `/projects/[id]` | Project detail view |
| `/projects/[id]/edit` | Project wizard editor |
| `/projects/[id]/review` | Review interface with comments |
| `/teams` | Team list |
| `/teams/[id]` | Team detail with projects |

## Section Content Schemas

### Overview
```json
{
  "problem_statement": "string",
  "proposed_solution": "string",
  "target_integration": "string",
  "business_justification": "string"
}
```

### Objectives
```json
{
  "objectives": [
    {
      "id": "string",
      "category": "workflow|automation|interface|decision_support|other",
      "description": "string",
      "success_metrics": ["string"],
      "priority": "high|medium|low"
    }
  ]
}
```

### Key Components
```json
{
  "ai_framework": {"name": "string", "version": "string", "justification": "string"},
  "llm_provider": {"provider": "string", "models": ["string"]},
  "plugins": [{"name": "string", "purpose": "string", "data_access": ["string"]}],
  "data_sources": [{"name": "string", "type": "string", "sensitivity": "string"}]
}
```

### Data Flow
```json
{
  "system_prompt": "string",
  "interaction_flow": [
    {"step": 1, "actor": "string", "action": "string", "description": "string"}
  ],
  "plugin_invocations": [
    {"trigger": "string", "plugin": "string", "input": "string", "output": "string"}
  ]
}
```

### Security & Governance
```json
{
  "authentication": {"method": "string", "sso_required": true},
  "data_privacy": {"pii_handling": "string", "retention": "string"},
  "audit_trails": {"logging_level": "string", "retention_period": "string"},
  "model_validation": {"output_filtering": true, "human_in_loop": true}
}
```

### Architecture Diagrams
```json
{
  "diagrams": [
    {"id": "string", "title": "string", "type": "string", "file_path": "string", "description": "string"}
  ],
  "notes": "string"
}
```

## Development Notes

- **No Authentication** - Skipped for MVP; uses default user ID 1
- **SQLite** - Default database for development; switch to PostgreSQL for production
- **Auto-save** - Wizard auto-saves drafts on navigation
- **CORS** - Configured for localhost:3000 frontend

## License

MIT

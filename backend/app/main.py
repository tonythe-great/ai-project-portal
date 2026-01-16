from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import get_settings
from .database import engine, Base
from .routers import projects_router, teams_router, dashboard_router, users_router

settings = get_settings()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    description="API for AI Project Submission Portal",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://ai-project-portal-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(projects_router)
app.include_router(teams_router)
app.include_router(dashboard_router)
app.include_router(users_router)


@app.get("/")
def root():
    return {"message": "AI Project Portal API", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}

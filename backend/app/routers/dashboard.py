from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from pydantic import BaseModel
from datetime import datetime, timedelta
from ..database import get_db
from ..models import Project, ProjectStatus, ReviewAction

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


class DashboardStats(BaseModel):
    total_projects: int
    drafts: int
    in_review: int
    approved: int
    rejected: int
    pending_reviews: int


class RecentActivity(BaseModel):
    id: int
    project_id: int
    project_title: str
    action: str
    created_at: datetime


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get dashboard statistics."""
    total = db.query(func.count(Project.id)).scalar()
    drafts = db.query(func.count(Project.id)).filter(Project.status == ProjectStatus.DRAFT).scalar()

    in_review_statuses = [
        ProjectStatus.SUBMITTED,
        ProjectStatus.TECHNICAL_REVIEW,
        ProjectStatus.SECURITY_REVIEW,
        ProjectStatus.CHANGES_REQUESTED,
    ]
    in_review = (
        db.query(func.count(Project.id))
        .filter(Project.status.in_(in_review_statuses))
        .scalar()
    )

    approved = (
        db.query(func.count(Project.id))
        .filter(Project.status == ProjectStatus.APPROVED)
        .scalar()
    )
    rejected = (
        db.query(func.count(Project.id))
        .filter(Project.status == ProjectStatus.REJECTED)
        .scalar()
    )

    pending_reviews = (
        db.query(func.count(Project.id))
        .filter(
            Project.status.in_(
                [
                    ProjectStatus.SUBMITTED,
                    ProjectStatus.TECHNICAL_REVIEW,
                    ProjectStatus.SECURITY_REVIEW,
                ]
            )
        )
        .scalar()
    )

    return DashboardStats(
        total_projects=total or 0,
        drafts=drafts or 0,
        in_review=in_review or 0,
        approved=approved or 0,
        rejected=rejected or 0,
        pending_reviews=pending_reviews or 0,
    )


@router.get("/recent", response_model=List[RecentActivity])
def get_recent_activity(limit: int = 10, db: Session = Depends(get_db)):
    """Get recent activity across all projects."""
    actions = (
        db.query(ReviewAction)
        .join(Project)
        .order_by(ReviewAction.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        RecentActivity(
            id=a.id,
            project_id=a.project_id,
            project_title=a.project.title,
            action=a.action.value,
            created_at=a.created_at,
        )
        for a in actions
    ]

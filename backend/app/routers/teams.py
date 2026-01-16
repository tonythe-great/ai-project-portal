from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
import re
from ..database import get_db
from ..models import Team, TeamMember, Project
from ..schemas.team import (
    TeamCreate,
    TeamResponse,
    TeamMemberCreate,
    TeamMemberResponse,
    TeamWithMembersResponse,
)
from ..schemas.project import ProjectResponse

router = APIRouter(prefix="/api/teams", tags=["teams"])


def generate_slug(name: str, db: Session) -> str:
    """Generate a URL-friendly slug from the team name."""
    slug = re.sub(r'[^a-zA-Z0-9\s-]', '', name.lower())
    slug = re.sub(r'[\s_]+', '-', slug)
    slug = re.sub(r'-+', '-', slug).strip('-')

    existing = db.query(Team).filter(Team.slug.like(f"{slug}%")).count()
    if existing > 0:
        slug = f"{slug}-{existing + 1}"
    return slug


@router.get("", response_model=List[TeamResponse])
def list_teams(db: Session = Depends(get_db)):
    """List all teams."""
    teams = db.query(Team).order_by(Team.name).all()
    return [TeamResponse.model_validate(t) for t in teams]


@router.post("", response_model=TeamResponse, status_code=201)
def create_team(team_data: TeamCreate, db: Session = Depends(get_db)):
    """Create a new team."""
    slug = team_data.slug if team_data.slug else generate_slug(team_data.name, db)

    existing = db.query(Team).filter(Team.slug == slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Team with this slug already exists")

    team = Team(
        name=team_data.name,
        slug=slug,
        description=team_data.description,
    )
    db.add(team)
    db.commit()
    db.refresh(team)
    return TeamResponse.model_validate(team)


@router.get("/{team_id}", response_model=TeamWithMembersResponse)
def get_team(team_id: int, db: Session = Depends(get_db)):
    """Get team details with members."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    return TeamWithMembersResponse(
        **TeamResponse.model_validate(team).model_dump(),
        members=[TeamMemberResponse.model_validate(m) for m in team.members],
    )


@router.post("/{team_id}/members", response_model=TeamMemberResponse, status_code=201)
def add_team_member(
    team_id: int, member_data: TeamMemberCreate, db: Session = Depends(get_db)
):
    """Add a member to a team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    existing = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == member_data.user_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="User is already a member of this team")

    member = TeamMember(
        team_id=team_id,
        user_id=member_data.user_id,
        role=member_data.role,
    )
    db.add(member)
    db.commit()
    db.refresh(member)
    return TeamMemberResponse.model_validate(member)


@router.delete("/{team_id}/members/{user_id}", status_code=204)
def remove_team_member(team_id: int, user_id: int, db: Session = Depends(get_db)):
    """Remove a member from a team."""
    member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user_id)
        .first()
    )
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")

    db.delete(member)
    db.commit()


@router.get("/{team_id}/projects", response_model=List[ProjectResponse])
def get_team_projects(team_id: int, db: Session = Depends(get_db)):
    """Get all projects for a team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    projects = (
        db.query(Project)
        .filter(Project.team_id == team_id)
        .order_by(Project.updated_at.desc())
        .all()
    )
    return [ProjectResponse.model_validate(p) for p in projects]

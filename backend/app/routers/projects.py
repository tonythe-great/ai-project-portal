from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from ..database import get_db
from ..models import Project, ProjectStatus, SectionType, Comment
from ..schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectListResponse,
    ProjectWithSectionsResponse,
)
from ..schemas.section import SectionUpdate, SectionResponse
from ..schemas.comment import CommentCreate, CommentUpdate, CommentResponse
from ..schemas.review import ReviewActionCreate, ReviewActionResponse
from ..services import ProjectService, WorkflowService

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("", response_model=ProjectListResponse)
def list_projects(
    status: Optional[ProjectStatus] = None,
    team_id: Optional[int] = None,
    author_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """List all projects with optional filters."""
    service = ProjectService(db)
    projects, total = service.list_projects(
        status=status,
        team_id=team_id,
        author_id=author_id,
        page=page,
        page_size=page_size,
    )
    return ProjectListResponse(
        projects=projects,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("", response_model=ProjectResponse, status_code=201)
def create_project(project_data: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project."""
    service = ProjectService(db)
    project = service.create_project(project_data)
    return project


@router.get("/{project_id}", response_model=ProjectWithSectionsResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get a project by ID with all sections."""
    service = ProjectService(db)
    project = service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    completion = service.get_completion_percentage(project_id)
    return ProjectWithSectionsResponse(
        **ProjectResponse.model_validate(project).model_dump(),
        sections=[SectionResponse.model_validate(s) for s in project.sections],
        completion_percentage=completion,
    )


@router.patch("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int, update_data: ProjectUpdate, db: Session = Depends(get_db)
):
    """Update project metadata."""
    service = ProjectService(db)
    project = service.update_project(project_id, update_data)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.delete("/{project_id}", status_code=204)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """Delete a project (only if in DRAFT status)."""
    service = ProjectService(db)
    if not service.delete_project(project_id):
        raise HTTPException(
            status_code=400,
            detail="Cannot delete project. Either not found or not in DRAFT status.",
        )


# Section endpoints
@router.get("/{project_id}/sections", response_model=List[SectionResponse])
def get_sections(project_id: int, db: Session = Depends(get_db)):
    """Get all sections for a project."""
    service = ProjectService(db)
    project = service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return [SectionResponse.model_validate(s) for s in project.sections]


@router.put("/{project_id}/sections/{section_type}", response_model=SectionResponse)
def update_section(
    project_id: int,
    section_type: SectionType,
    update_data: SectionUpdate,
    db: Session = Depends(get_db),
):
    """Create or update a project section."""
    service = ProjectService(db)
    project = service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    section = service.update_section(project_id, section_type, update_data)
    return SectionResponse.model_validate(section)


# Workflow endpoints
@router.post("/{project_id}/submit", response_model=ReviewActionResponse)
def submit_for_review(
    project_id: int, reviewer_id: int = Query(...), db: Session = Depends(get_db)
):
    """Submit a project for review."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.submit_for_review(project, reviewer_id)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot submit project. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.post("/{project_id}/move-to-technical", response_model=ReviewActionResponse)
def move_to_technical_review(
    project_id: int,
    reviewer_id: int = Query(...),
    comment: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Move project to technical review."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.move_to_technical_review(project, reviewer_id, comment)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot move to technical review. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.post("/{project_id}/move-to-security", response_model=ReviewActionResponse)
def move_to_security_review(
    project_id: int,
    reviewer_id: int = Query(...),
    comment: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Move project to security review."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.move_to_security_review(project, reviewer_id, comment)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot move to security review. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.post("/{project_id}/approve", response_model=ReviewActionResponse)
def approve_project(
    project_id: int,
    reviewer_id: int = Query(...),
    comment: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """Approve a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.approve(project, reviewer_id, comment)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot approve project. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.post("/{project_id}/request-changes", response_model=ReviewActionResponse)
def request_changes(
    project_id: int,
    reviewer_id: int = Query(...),
    comment: str = Query(...),
    db: Session = Depends(get_db),
):
    """Request changes on a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.request_changes(project, reviewer_id, comment)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot request changes. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.post("/{project_id}/reject", response_model=ReviewActionResponse)
def reject_project(
    project_id: int,
    reviewer_id: int = Query(...),
    comment: str = Query(...),
    db: Session = Depends(get_db),
):
    """Reject a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    action = workflow.reject(project, reviewer_id, comment)
    if not action:
        raise HTTPException(
            status_code=400,
            detail="Cannot reject project. Invalid status transition.",
        )
    return ReviewActionResponse.model_validate(action)


@router.get("/{project_id}/history", response_model=List[ReviewActionResponse])
def get_review_history(project_id: int, db: Session = Depends(get_db)):
    """Get the review history for a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    workflow = WorkflowService(db)
    history = workflow.get_review_history(project_id)
    return [ReviewActionResponse.model_validate(a) for a in history]


# Comment endpoints
@router.get("/{project_id}/comments", response_model=List[CommentResponse])
def get_comments(
    project_id: int,
    section_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    """Get comments for a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    query = db.query(Comment).filter(Comment.project_id == project_id, Comment.parent_id.is_(None))
    if section_id:
        query = query.filter(Comment.section_id == section_id)

    comments = query.order_by(Comment.created_at.desc()).all()
    return [CommentResponse.model_validate(c) for c in comments]


@router.post("/{project_id}/comments", response_model=CommentResponse, status_code=201)
def create_comment(
    project_id: int, comment_data: CommentCreate, db: Session = Depends(get_db)
):
    """Add a comment to a project."""
    project_service = ProjectService(db)
    project = project_service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    comment = Comment(
        project_id=project_id,
        section_id=comment_data.section_id,
        author_id=comment_data.author_id,
        content=comment_data.content,
        parent_id=comment_data.parent_id,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return CommentResponse.model_validate(comment)


@router.patch("/{project_id}/comments/{comment_id}", response_model=CommentResponse)
def update_comment(
    project_id: int,
    comment_id: int,
    update_data: CommentUpdate,
    db: Session = Depends(get_db),
):
    """Update a comment."""
    comment = (
        db.query(Comment)
        .filter(Comment.id == comment_id, Comment.project_id == project_id)
        .first()
    )
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")

    if update_data.content is not None:
        comment.content = update_data.content
    if update_data.is_resolved is not None:
        comment.is_resolved = update_data.is_resolved

    db.commit()
    db.refresh(comment)
    return CommentResponse.model_validate(comment)


@router.post("/{project_id}/comments/{comment_id}/resolve", response_model=CommentResponse)
def resolve_comment(
    project_id: int, comment_id: int, db: Session = Depends(get_db)
):
    """Resolve a comment."""
    comment = (
        db.query(Comment)
        .filter(Comment.id == comment_id, Comment.project_id == project_id)
        .first()
    )
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")

    comment.is_resolved = True
    db.commit()
    db.refresh(comment)
    return CommentResponse.model_validate(comment)

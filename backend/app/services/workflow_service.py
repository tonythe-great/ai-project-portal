from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from ..models import Project, ProjectStatus, ReviewAction, ReviewActionType
from ..schemas.review import ReviewActionCreate


class WorkflowService:
    """Handles project status transitions and review workflow."""

    # Define valid status transitions
    VALID_TRANSITIONS = {
        ProjectStatus.DRAFT: [ProjectStatus.SUBMITTED],
        ProjectStatus.SUBMITTED: [
            ProjectStatus.TECHNICAL_REVIEW,
            ProjectStatus.CHANGES_REQUESTED,
            ProjectStatus.REJECTED,
        ],
        ProjectStatus.TECHNICAL_REVIEW: [
            ProjectStatus.SECURITY_REVIEW,
            ProjectStatus.CHANGES_REQUESTED,
            ProjectStatus.REJECTED,
        ],
        ProjectStatus.SECURITY_REVIEW: [
            ProjectStatus.APPROVED,
            ProjectStatus.CHANGES_REQUESTED,
            ProjectStatus.REJECTED,
        ],
        ProjectStatus.CHANGES_REQUESTED: [ProjectStatus.SUBMITTED],
        ProjectStatus.APPROVED: [],
        ProjectStatus.REJECTED: [],
    }

    def __init__(self, db: Session):
        self.db = db

    def can_transition(self, current_status: ProjectStatus, new_status: ProjectStatus) -> bool:
        """Check if a status transition is valid."""
        valid_next_states = self.VALID_TRANSITIONS.get(current_status, [])
        return new_status in valid_next_states

    def submit_for_review(self, project: Project, reviewer_id: int) -> Optional[ReviewAction]:
        """Submit a project for review."""
        if project.status not in [ProjectStatus.DRAFT, ProjectStatus.CHANGES_REQUESTED]:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.SUBMITTED
        project.submitted_at = datetime.utcnow()

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.SUBMIT,
            from_status=from_status,
            to_status=ProjectStatus.SUBMITTED.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def move_to_technical_review(
        self, project: Project, reviewer_id: int, comment: Optional[str] = None
    ) -> Optional[ReviewAction]:
        """Move project to technical review."""
        if project.status != ProjectStatus.SUBMITTED:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.TECHNICAL_REVIEW

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.MOVE_TO_TECHNICAL,
            comment=comment,
            from_status=from_status,
            to_status=ProjectStatus.TECHNICAL_REVIEW.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def move_to_security_review(
        self, project: Project, reviewer_id: int, comment: Optional[str] = None
    ) -> Optional[ReviewAction]:
        """Move project to security review."""
        if project.status != ProjectStatus.TECHNICAL_REVIEW:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.SECURITY_REVIEW

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.MOVE_TO_SECURITY,
            comment=comment,
            from_status=from_status,
            to_status=ProjectStatus.SECURITY_REVIEW.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def approve(
        self, project: Project, reviewer_id: int, comment: Optional[str] = None
    ) -> Optional[ReviewAction]:
        """Approve a project."""
        if project.status != ProjectStatus.SECURITY_REVIEW:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.APPROVED

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.APPROVE,
            comment=comment,
            from_status=from_status,
            to_status=ProjectStatus.APPROVED.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def request_changes(
        self, project: Project, reviewer_id: int, comment: str
    ) -> Optional[ReviewAction]:
        """Request changes on a project."""
        if project.status not in [
            ProjectStatus.SUBMITTED,
            ProjectStatus.TECHNICAL_REVIEW,
            ProjectStatus.SECURITY_REVIEW,
        ]:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.CHANGES_REQUESTED

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.REQUEST_CHANGES,
            comment=comment,
            from_status=from_status,
            to_status=ProjectStatus.CHANGES_REQUESTED.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def reject(
        self, project: Project, reviewer_id: int, comment: str
    ) -> Optional[ReviewAction]:
        """Reject a project."""
        if project.status not in [
            ProjectStatus.SUBMITTED,
            ProjectStatus.TECHNICAL_REVIEW,
            ProjectStatus.SECURITY_REVIEW,
        ]:
            return None

        from_status = project.status.value
        project.status = ProjectStatus.REJECTED

        action = ReviewAction(
            project_id=project.id,
            reviewer_id=reviewer_id,
            action=ReviewActionType.REJECT,
            comment=comment,
            from_status=from_status,
            to_status=ProjectStatus.REJECTED.value,
        )
        self.db.add(action)
        self.db.commit()
        self.db.refresh(action)
        return action

    def get_review_history(self, project_id: int) -> list[ReviewAction]:
        """Get the review history for a project."""
        return (
            self.db.query(ReviewAction)
            .filter(ReviewAction.project_id == project_id)
            .order_by(ReviewAction.created_at.asc())
            .all()
        )

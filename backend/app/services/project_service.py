from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, List
import re
from ..models import Project, ProjectSection, SectionType, ProjectStatus
from ..schemas.project import ProjectCreate, ProjectUpdate
from ..schemas.section import SectionUpdate


class ProjectService:
    def __init__(self, db: Session):
        self.db = db

    def _generate_slug(self, title: str) -> str:
        """Generate a URL-friendly slug from the title."""
        slug = re.sub(r'[^a-zA-Z0-9\s-]', '', title.lower())
        slug = re.sub(r'[\s_]+', '-', slug)
        slug = re.sub(r'-+', '-', slug).strip('-')

        # Check for existing slugs and append number if needed
        existing = self.db.query(Project).filter(Project.slug.like(f"{slug}%")).count()
        if existing > 0:
            slug = f"{slug}-{existing + 1}"
        return slug

    def create_project(self, project_data: ProjectCreate) -> Project:
        """Create a new project with default sections."""
        slug = self._generate_slug(project_data.title)

        project = Project(
            title=project_data.title,
            slug=slug,
            author_id=project_data.author_id,
            team_id=project_data.team_id,
            status=ProjectStatus.DRAFT,
        )
        self.db.add(project)
        self.db.flush()

        # Create default sections
        section_order = {
            SectionType.OVERVIEW: 1,
            SectionType.OBJECTIVES: 2,
            SectionType.KEY_COMPONENTS: 3,
            SectionType.DATA_FLOW: 4,
            SectionType.SECURITY_GOVERNANCE: 5,
            SectionType.ARCHITECTURE_DIAGRAM: 6,
        }

        for section_type, order in section_order.items():
            section = ProjectSection(
                project_id=project.id,
                section_type=section_type,
                content={},
                is_complete=False,
                order=order,
            )
            self.db.add(section)

        self.db.commit()
        self.db.refresh(project)
        return project

    def get_project(self, project_id: int) -> Optional[Project]:
        """Get a project by ID."""
        return self.db.query(Project).filter(Project.id == project_id).first()

    def get_project_by_slug(self, slug: str) -> Optional[Project]:
        """Get a project by slug."""
        return self.db.query(Project).filter(Project.slug == slug).first()

    def list_projects(
        self,
        status: Optional[ProjectStatus] = None,
        team_id: Optional[int] = None,
        author_id: Optional[int] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[List[Project], int]:
        """List projects with optional filters."""
        query = self.db.query(Project)

        if status:
            query = query.filter(Project.status == status)
        if team_id:
            query = query.filter(Project.team_id == team_id)
        if author_id:
            query = query.filter(Project.author_id == author_id)

        total = query.count()
        projects = (
            query.order_by(Project.updated_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )

        return projects, total

    def update_project(self, project_id: int, update_data: ProjectUpdate) -> Optional[Project]:
        """Update project metadata."""
        project = self.get_project(project_id)
        if not project:
            return None

        if update_data.title is not None:
            project.title = update_data.title
        if update_data.team_id is not None:
            project.team_id = update_data.team_id

        self.db.commit()
        self.db.refresh(project)
        return project

    def delete_project(self, project_id: int) -> bool:
        """Delete a project (only if in DRAFT status)."""
        project = self.get_project(project_id)
        if not project or project.status != ProjectStatus.DRAFT:
            return False

        self.db.delete(project)
        self.db.commit()
        return True

    def get_section(self, project_id: int, section_type: SectionType) -> Optional[ProjectSection]:
        """Get a specific section of a project."""
        return (
            self.db.query(ProjectSection)
            .filter(
                ProjectSection.project_id == project_id,
                ProjectSection.section_type == section_type,
            )
            .first()
        )

    def update_section(
        self, project_id: int, section_type: SectionType, update_data: SectionUpdate
    ) -> Optional[ProjectSection]:
        """Update a project section."""
        section = self.get_section(project_id, section_type)
        if not section:
            # Create section if it doesn't exist
            section = ProjectSection(
                project_id=project_id,
                section_type=section_type,
                order=list(SectionType).index(section_type) + 1,
            )
            self.db.add(section)

        section.content = update_data.content
        if update_data.is_complete is not None:
            section.is_complete = update_data.is_complete

        self.db.commit()
        self.db.refresh(section)
        return section

    def get_completion_percentage(self, project_id: int) -> int:
        """Calculate the completion percentage of a project."""
        sections = (
            self.db.query(ProjectSection)
            .filter(ProjectSection.project_id == project_id)
            .all()
        )
        if not sections:
            return 0

        completed = sum(1 for s in sections if s.is_complete)
        return int((completed / len(sections)) * 100)

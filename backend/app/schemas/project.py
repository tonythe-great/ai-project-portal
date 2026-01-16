from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from ..models.project import ProjectStatus


class ProjectBase(BaseModel):
    title: str


class ProjectCreate(ProjectBase):
    team_id: Optional[int] = None
    author_id: int


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    team_id: Optional[int] = None


class ProjectResponse(ProjectBase):
    id: int
    slug: str
    status: ProjectStatus
    author_id: int
    team_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime]

    class Config:
        from_attributes = True


class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    page: int
    page_size: int


class ProjectWithSectionsResponse(ProjectResponse):
    sections: List["SectionResponse"] = []
    completion_percentage: int = 0


from .section import SectionResponse
ProjectWithSectionsResponse.model_rebuild()

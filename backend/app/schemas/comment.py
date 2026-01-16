from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class CommentBase(BaseModel):
    content: str


class CommentCreate(CommentBase):
    section_id: Optional[int] = None
    parent_id: Optional[int] = None
    author_id: int


class CommentUpdate(BaseModel):
    content: Optional[str] = None
    is_resolved: Optional[bool] = None


class CommentResponse(CommentBase):
    id: int
    project_id: int
    section_id: Optional[int]
    author_id: int
    is_resolved: bool
    parent_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    replies: List["CommentResponse"] = []

    class Config:
        from_attributes = True


CommentResponse.model_rebuild()

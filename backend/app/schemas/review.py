from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from ..models.review import ReviewActionType


class ReviewActionCreate(BaseModel):
    action: ReviewActionType
    comment: Optional[str] = None
    reviewer_id: int


class ReviewActionResponse(BaseModel):
    id: int
    project_id: int
    reviewer_id: int
    action: ReviewActionType
    comment: Optional[str]
    from_status: str
    to_status: str
    created_at: datetime

    class Config:
        from_attributes = True

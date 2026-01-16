from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from ..models.team import TeamRole


class TeamBase(BaseModel):
    name: str
    description: Optional[str] = None


class TeamCreate(TeamBase):
    slug: Optional[str] = None


class TeamResponse(TeamBase):
    id: int
    slug: str
    created_at: datetime

    class Config:
        from_attributes = True


class TeamMemberBase(BaseModel):
    role: TeamRole = TeamRole.MEMBER


class TeamMemberCreate(TeamMemberBase):
    user_id: int


class TeamMemberResponse(TeamMemberBase):
    id: int
    user_id: int
    team_id: int
    joined_at: datetime

    class Config:
        from_attributes = True


class TeamWithMembersResponse(TeamResponse):
    members: List[TeamMemberResponse] = []

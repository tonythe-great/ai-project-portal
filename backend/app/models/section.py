from sqlalchemy import Column, Integer, Boolean, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from ..database import Base


class SectionType(str, enum.Enum):
    OVERVIEW = "OVERVIEW"
    OBJECTIVES = "OBJECTIVES"
    KEY_COMPONENTS = "KEY_COMPONENTS"
    DATA_FLOW = "DATA_FLOW"
    SECURITY_GOVERNANCE = "SECURITY_GOVERNANCE"
    ARCHITECTURE_DIAGRAM = "ARCHITECTURE_DIAGRAM"


class ProjectSection(Base):
    __tablename__ = "project_sections"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    section_type = Column(Enum(SectionType), nullable=False)
    content = Column(JSON, default=dict)
    is_complete = Column(Boolean, default=False)
    order = Column(Integer, default=0)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    project = relationship("Project", back_populates="sections")
    comments = relationship("Comment", back_populates="section")

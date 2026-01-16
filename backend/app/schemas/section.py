from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Any, Dict, Union, Literal
from ..models.section import SectionType


# Overview Section Content
class OverviewContent(BaseModel):
    problem_statement: str = ""
    proposed_solution: str = ""
    target_integration: str = ""
    business_justification: str = ""


# Objectives Section Content
class Objective(BaseModel):
    id: str
    category: Literal["workflow", "automation", "interface", "decision_support", "other"]
    description: str
    success_metrics: List[str] = []
    priority: Literal["high", "medium", "low"] = "medium"


class ObjectivesContent(BaseModel):
    objectives: List[Objective] = []


# Key Components Section Content
class AIFramework(BaseModel):
    name: str = ""
    version: str = ""
    justification: str = ""


class LLMProvider(BaseModel):
    provider: str = ""
    models: List[str] = []


class Plugin(BaseModel):
    name: str
    purpose: str
    data_access: List[str] = []


class DataSource(BaseModel):
    name: str
    type: str
    sensitivity: Literal["public", "internal", "confidential", "restricted"] = "internal"


class KeyComponentsContent(BaseModel):
    ai_framework: AIFramework = AIFramework()
    llm_provider: LLMProvider = LLMProvider()
    plugins: List[Plugin] = []
    data_sources: List[DataSource] = []


# Data Flow Section Content
class InteractionStep(BaseModel):
    step: int
    actor: str
    action: str
    description: str


class PluginInvocation(BaseModel):
    trigger: str
    plugin: str
    input: str
    output: str


class DataFlowContent(BaseModel):
    system_prompt: str = ""
    interaction_flow: List[InteractionStep] = []
    plugin_invocations: List[PluginInvocation] = []


# Security & Governance Section Content
class Authentication(BaseModel):
    method: str = ""
    sso_required: bool = False


class DataPrivacy(BaseModel):
    pii_handling: str = ""
    retention: str = ""


class AuditTrails(BaseModel):
    logging_level: str = ""
    retention_period: str = ""


class ModelValidation(BaseModel):
    output_filtering: bool = False
    human_in_loop: bool = False


class SecurityGovernanceContent(BaseModel):
    authentication: Authentication = Authentication()
    data_privacy: DataPrivacy = DataPrivacy()
    audit_trails: AuditTrails = AuditTrails()
    model_validation: ModelValidation = ModelValidation()


# Architecture Diagram Section Content
class Diagram(BaseModel):
    id: str
    title: str
    type: str
    file_path: str = ""
    description: str = ""


class ArchitectureDiagramContent(BaseModel):
    diagrams: List[Diagram] = []
    notes: str = ""


# Union type for all section content
SectionContent = Union[
    OverviewContent,
    ObjectivesContent,
    KeyComponentsContent,
    DataFlowContent,
    SecurityGovernanceContent,
    ArchitectureDiagramContent,
    Dict[str, Any],
]


class SectionUpdate(BaseModel):
    content: Dict[str, Any]
    is_complete: Optional[bool] = None


class SectionResponse(BaseModel):
    id: int
    project_id: int
    section_type: SectionType
    content: Dict[str, Any]
    is_complete: bool
    order: int
    updated_at: datetime

    class Config:
        from_attributes = True

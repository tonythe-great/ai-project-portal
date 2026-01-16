// Enums
export enum ProjectStatus {
  DRAFT = "DRAFT",
  SUBMITTED = "SUBMITTED",
  TECHNICAL_REVIEW = "TECHNICAL_REVIEW",
  SECURITY_REVIEW = "SECURITY_REVIEW",
  CHANGES_REQUESTED = "CHANGES_REQUESTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export enum SectionType {
  OVERVIEW = "OVERVIEW",
  OBJECTIVES = "OBJECTIVES",
  KEY_COMPONENTS = "KEY_COMPONENTS",
  DATA_FLOW = "DATA_FLOW",
  SECURITY_GOVERNANCE = "SECURITY_GOVERNANCE",
  ARCHITECTURE_DIAGRAM = "ARCHITECTURE_DIAGRAM",
}

export enum TeamRole {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  REVIEWER = "REVIEWER",
  MEMBER = "MEMBER",
}

export enum ReviewActionType {
  SUBMIT = "SUBMIT",
  APPROVE = "APPROVE",
  REQUEST_CHANGES = "REQUEST_CHANGES",
  REJECT = "REJECT",
  MOVE_TO_TECHNICAL = "MOVE_TO_TECHNICAL",
  MOVE_TO_SECURITY = "MOVE_TO_SECURITY",
}

// User
export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

// Team
export interface Team {
  id: number;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
}

export interface TeamMember {
  id: number;
  user_id: number;
  team_id: number;
  role: TeamRole;
  joined_at: string;
}

// Project
export interface Project {
  id: number;
  title: string;
  slug: string;
  status: ProjectStatus;
  author_id: number;
  team_id?: number;
  created_at: string;
  updated_at: string;
  submitted_at?: string;
}

export interface ProjectWithSections extends Project {
  sections: Section[];
  completion_percentage: number;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  page: number;
  page_size: number;
}

// Sections
export interface Section {
  id: number;
  project_id: number;
  section_type: SectionType;
  content: Record<string, any>;
  is_complete: boolean;
  order: number;
  updated_at: string;
}

// Section Content Types
export interface OverviewContent {
  problem_statement: string;
  proposed_solution: string;
  target_integration: string;
  business_justification: string;
}

export interface Objective {
  id: string;
  category: "workflow" | "automation" | "interface" | "decision_support" | "other";
  description: string;
  success_metrics: string[];
  priority: "high" | "medium" | "low";
}

export interface ObjectivesContent {
  objectives: Objective[];
}

export interface AIFramework {
  name: string;
  version: string;
  justification: string;
}

export interface LLMProvider {
  provider: string;
  models: string[];
}

export interface Plugin {
  name: string;
  purpose: string;
  data_access: string[];
}

export interface DataSource {
  name: string;
  type: string;
  sensitivity: "public" | "internal" | "confidential" | "restricted";
}

export interface KeyComponentsContent {
  ai_framework: AIFramework;
  llm_provider: LLMProvider;
  plugins: Plugin[];
  data_sources: DataSource[];
}

export interface InteractionStep {
  step: number;
  actor: string;
  action: string;
  description: string;
}

export interface PluginInvocation {
  trigger: string;
  plugin: string;
  input: string;
  output: string;
}

export interface DataFlowContent {
  system_prompt: string;
  interaction_flow: InteractionStep[];
  plugin_invocations: PluginInvocation[];
}

export interface Authentication {
  method: string;
  sso_required: boolean;
}

export interface DataPrivacy {
  pii_handling: string;
  retention: string;
}

export interface AuditTrails {
  logging_level: string;
  retention_period: string;
}

export interface ModelValidation {
  output_filtering: boolean;
  human_in_loop: boolean;
}

export interface SecurityGovernanceContent {
  authentication: Authentication;
  data_privacy: DataPrivacy;
  audit_trails: AuditTrails;
  model_validation: ModelValidation;
}

export interface Diagram {
  id: string;
  title: string;
  type: string;
  file_path: string;
  description: string;
}

export interface ArchitectureDiagramContent {
  diagrams: Diagram[];
  notes: string;
}

// Comments
export interface Comment {
  id: number;
  project_id: number;
  section_id?: number;
  author_id: number;
  content: string;
  is_resolved: boolean;
  parent_id?: number;
  created_at: string;
  updated_at: string;
  replies: Comment[];
}

// Review Actions
export interface ReviewAction {
  id: number;
  project_id: number;
  reviewer_id: number;
  action: ReviewActionType;
  comment?: string;
  from_status: string;
  to_status: string;
  created_at: string;
}

// Dashboard
export interface DashboardStats {
  total_projects: number;
  drafts: number;
  in_review: number;
  approved: number;
  rejected: number;
  pending_reviews: number;
}

export interface RecentActivity {
  id: number;
  project_id: number;
  project_title: string;
  action: string;
  created_at: string;
}

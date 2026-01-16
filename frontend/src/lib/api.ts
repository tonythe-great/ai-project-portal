import {
  Project,
  ProjectWithSections,
  ProjectListResponse,
  Section,
  SectionType,
  Comment,
  ReviewAction,
  Team,
  User,
  DashboardStats,
  RecentActivity,
  ProjectStatus,
} from "@/types";

// Use environment variable for production, fallback to /api for local dev (proxied by next.config.js)
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Projects API
export const projectsApi = {
  list: (params?: {
    status?: ProjectStatus;
    team_id?: number;
    author_id?: number;
    page?: number;
    page_size?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.team_id) searchParams.set("team_id", params.team_id.toString());
    if (params?.author_id)
      searchParams.set("author_id", params.author_id.toString());
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.page_size)
      searchParams.set("page_size", params.page_size.toString());

    const query = searchParams.toString();
    return fetchAPI<ProjectListResponse>(`/projects${query ? `?${query}` : ""}`);
  },

  get: (id: number) => fetchAPI<ProjectWithSections>(`/projects/${id}`),

  create: (data: { title: string; team_id?: number; author_id: number }) =>
    fetchAPI<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: { title?: string; team_id?: number }) =>
    fetchAPI<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    fetchAPI<void>(`/projects/${id}`, { method: "DELETE" }),
};

// Sections API
export const sectionsApi = {
  list: (projectId: number) =>
    fetchAPI<Section[]>(`/projects/${projectId}/sections`),

  update: (
    projectId: number,
    sectionType: SectionType,
    data: { content: Record<string, any>; is_complete?: boolean }
  ) =>
    fetchAPI<Section>(`/projects/${projectId}/sections/${sectionType}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// Workflow API
export const workflowApi = {
  submit: (projectId: number, reviewerId: number) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/submit?reviewer_id=${reviewerId}`,
      { method: "POST" }
    ),

  moveToTechnical: (projectId: number, reviewerId: number, comment?: string) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/move-to-technical?reviewer_id=${reviewerId}${
        comment ? `&comment=${encodeURIComponent(comment)}` : ""
      }`,
      { method: "POST" }
    ),

  moveToSecurity: (projectId: number, reviewerId: number, comment?: string) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/move-to-security?reviewer_id=${reviewerId}${
        comment ? `&comment=${encodeURIComponent(comment)}` : ""
      }`,
      { method: "POST" }
    ),

  approve: (projectId: number, reviewerId: number, comment?: string) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/approve?reviewer_id=${reviewerId}${
        comment ? `&comment=${encodeURIComponent(comment)}` : ""
      }`,
      { method: "POST" }
    ),

  requestChanges: (projectId: number, reviewerId: number, comment: string) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/request-changes?reviewer_id=${reviewerId}&comment=${encodeURIComponent(
        comment
      )}`,
      { method: "POST" }
    ),

  reject: (projectId: number, reviewerId: number, comment: string) =>
    fetchAPI<ReviewAction>(
      `/projects/${projectId}/reject?reviewer_id=${reviewerId}&comment=${encodeURIComponent(
        comment
      )}`,
      { method: "POST" }
    ),

  getHistory: (projectId: number) =>
    fetchAPI<ReviewAction[]>(`/projects/${projectId}/history`),
};

// Comments API
export const commentsApi = {
  list: (projectId: number, sectionId?: number) => {
    const query = sectionId ? `?section_id=${sectionId}` : "";
    return fetchAPI<Comment[]>(`/projects/${projectId}/comments${query}`);
  },

  create: (
    projectId: number,
    data: {
      content: string;
      section_id?: number;
      parent_id?: number;
      author_id: number;
    }
  ) =>
    fetchAPI<Comment>(`/projects/${projectId}/comments`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    projectId: number,
    commentId: number,
    data: { content?: string; is_resolved?: boolean }
  ) =>
    fetchAPI<Comment>(`/projects/${projectId}/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  resolve: (projectId: number, commentId: number) =>
    fetchAPI<Comment>(`/projects/${projectId}/comments/${commentId}/resolve`, {
      method: "POST",
    }),
};

// Teams API
export const teamsApi = {
  list: () => fetchAPI<Team[]>("/teams"),

  get: (id: number) => fetchAPI<Team>(`/teams/${id}`),

  create: (data: { name: string; description?: string; slug?: string }) =>
    fetchAPI<Team>("/teams", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProjects: (teamId: number) =>
    fetchAPI<Project[]>(`/teams/${teamId}/projects`),

  addMember: (teamId: number, data: { user_id: number; role: string }) =>
    fetchAPI<any>(`/teams/${teamId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  removeMember: (teamId: number, userId: number) =>
    fetchAPI<void>(`/teams/${teamId}/members/${userId}`, { method: "DELETE" }),
};

// Users API
export const usersApi = {
  list: () => fetchAPI<User[]>("/users"),

  get: (id: number) => fetchAPI<User>(`/users/${id}`),

  create: (data: { name: string; email: string }) =>
    fetchAPI<User>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Dashboard API
export const dashboardApi = {
  getStats: () => fetchAPI<DashboardStats>("/dashboard/stats"),

  getRecentActivity: (limit?: number) =>
    fetchAPI<RecentActivity[]>(
      `/dashboard/recent${limit ? `?limit=${limit}` : ""}`
    ),
};

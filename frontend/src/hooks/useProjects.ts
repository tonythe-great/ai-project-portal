import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi, sectionsApi, workflowApi, commentsApi } from "@/lib/api";
import { ProjectStatus, SectionType } from "@/types";

export function useProjects(params?: {
  status?: ProjectStatus;
  team_id?: number;
  author_id?: number;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: ["projects", params],
    queryFn: () => projectsApi.list(params),
  });
}

export function useProject(id: number) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: () => projectsApi.get(id),
    enabled: !isNaN(id),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { title?: string; team_id?: number } }) =>
      projectsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", variables.id] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateSection(projectId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sectionType,
      content,
      is_complete,
    }: {
      sectionType: SectionType;
      content: Record<string, any>;
      is_complete?: boolean;
    }) => sectionsApi.update(projectId, sectionType, { content, is_complete }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });
}

export function useSubmitForReview(projectId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewerId: number) => workflowApi.submit(projectId, reviewerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project-history", projectId] });
    },
  });
}

export function useProjectHistory(projectId: number) {
  return useQuery({
    queryKey: ["project-history", projectId],
    queryFn: () => workflowApi.getHistory(projectId),
    enabled: !isNaN(projectId),
  });
}

export function useProjectComments(projectId: number, sectionId?: number) {
  return useQuery({
    queryKey: ["comments", projectId, sectionId],
    queryFn: () => commentsApi.list(projectId, sectionId),
    enabled: !isNaN(projectId),
  });
}

export function useAddComment(projectId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      content: string;
      section_id?: number;
      parent_id?: number;
      author_id: number;
    }) => commentsApi.create(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", projectId] });
    },
  });
}

export function useResolveComment(projectId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) => commentsApi.resolve(projectId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", projectId] });
    },
  });
}

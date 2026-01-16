"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { projectsApi, workflowApi, commentsApi } from "@/lib/api";
import {
  formatDateTime,
  getStatusColor,
  getStatusLabel,
  getSectionLabel,
} from "@/lib/utils";
import { ProjectStatus, SectionType, Comment as CommentType } from "@/types";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  Send,
  ArrowRight,
} from "lucide-react";

export default function ProjectReviewPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = Number(params.id);

  const [reviewComment, setReviewComment] = useState("");
  const [newComment, setNewComment] = useState("");
  const [selectedSection, setSelectedSection] = useState<number | null>(null);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.get(projectId),
    enabled: !isNaN(projectId),
  });

  const { data: comments } = useQuery({
    queryKey: ["comments", projectId],
    queryFn: () => commentsApi.list(projectId),
    enabled: !isNaN(projectId),
  });

  const addCommentMutation = useMutation({
    mutationFn: (content: string) =>
      commentsApi.create(projectId, {
        content,
        section_id: selectedSection || undefined,
        author_id: 1,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", projectId] });
      setNewComment("");
    },
  });

  const resolveCommentMutation = useMutation({
    mutationFn: (commentId: number) => commentsApi.resolve(projectId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", projectId] });
    },
  });

  const moveToTechnicalMutation = useMutation({
    mutationFn: () => workflowApi.moveToTechnical(projectId, 1, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      setReviewComment("");
    },
  });

  const moveToSecurityMutation = useMutation({
    mutationFn: () => workflowApi.moveToSecurity(projectId, 1, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      setReviewComment("");
    },
  });

  const approveMutation = useMutation({
    mutationFn: () => workflowApi.approve(projectId, 1, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      router.push(`/projects/${projectId}`);
    },
  });

  const requestChangesMutation = useMutation({
    mutationFn: () => workflowApi.requestChanges(projectId, 1, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      setReviewComment("");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => workflowApi.reject(projectId, 1, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      router.push(`/projects/${projectId}`);
    },
  });

  if (isLoading || !project) {
    return (
      <div className="flex flex-col">
        <Header title="Loading..." />
        <div className="flex-1 p-6">
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    );
  }

  const canReview = [
    ProjectStatus.SUBMITTED,
    ProjectStatus.TECHNICAL_REVIEW,
    ProjectStatus.SECURITY_REVIEW,
  ].includes(project.status);

  const renderSectionPreview = (sectionType: SectionType) => {
    const section = project.sections.find((s) => s.section_type === sectionType);
    if (!section) return null;

    return (
      <div className="text-sm">
        <pre className="bg-muted p-4 rounded-lg overflow-auto whitespace-pre-wrap">
          {JSON.stringify(section.content, null, 2)}
        </pre>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen">
      <Header title={`Review: ${project.title}`} />

      <div className="flex-1 p-6 overflow-hidden">
        <div className="mb-4 flex items-center justify-between">
          <Link href={`/projects/${project.id}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Project
            </Button>
          </Link>
          <Badge className={getStatusColor(project.status)}>
            {getStatusLabel(project.status)}
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 h-[calc(100%-4rem)]">
          {/* Section Content */}
          <div className="lg:col-span-2 overflow-auto">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Project Content</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue={SectionType.OVERVIEW}>
                  <TabsList className="w-full flex-wrap h-auto gap-1 p-1 mb-4">
                    {Object.values(SectionType).map((type) => (
                      <TabsTrigger key={type} value={type} className="text-xs">
                        {getSectionLabel(type)}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {Object.values(SectionType).map((type) => (
                    <TabsContent key={type} value={type}>
                      {renderSectionPreview(type)}
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Review Panel */}
          <div className="space-y-4 overflow-auto">
            {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Comments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    rows={2}
                  />
                  <Button
                    size="icon"
                    onClick={() => addCommentMutation.mutate(newComment)}
                    disabled={!newComment.trim() || addCommentMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>

                <Separator />

                {!comments || comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No comments yet
                  </p>
                ) : (
                  <div className="space-y-4 max-h-64 overflow-auto">
                    {comments.map((comment) => (
                      <div
                        key={comment.id}
                        className={`border rounded-lg p-3 ${
                          comment.is_resolved ? "bg-muted/50" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm">{comment.content}</p>
                          {!comment.is_resolved && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                resolveCommentMutation.mutate(comment.id)
                              }
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(comment.created_at)}
                          </span>
                          {comment.is_resolved && (
                            <Badge variant="outline" className="text-xs">
                              Resolved
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Actions */}
            {canReview && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Review Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Add a review comment (optional for approve, required for reject/request changes)..."
                    rows={3}
                  />

                  <div className="space-y-2">
                    {project.status === ProjectStatus.SUBMITTED && (
                      <Button
                        className="w-full"
                        variant="outline"
                        onClick={() => moveToTechnicalMutation.mutate()}
                        disabled={moveToTechnicalMutation.isPending}
                      >
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Move to Technical Review
                      </Button>
                    )}

                    {project.status === ProjectStatus.TECHNICAL_REVIEW && (
                      <Button
                        className="w-full"
                        variant="outline"
                        onClick={() => moveToSecurityMutation.mutate()}
                        disabled={moveToSecurityMutation.isPending}
                      >
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Move to Security Review
                      </Button>
                    )}

                    {project.status === ProjectStatus.SECURITY_REVIEW && (
                      <Button
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => approveMutation.mutate()}
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                    )}

                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => requestChangesMutation.mutate()}
                      disabled={
                        !reviewComment.trim() ||
                        requestChangesMutation.isPending
                      }
                    >
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Request Changes
                    </Button>

                    <Button
                      className="w-full"
                      variant="destructive"
                      onClick={() => rejectMutation.mutate()}
                      disabled={!reviewComment.trim() || rejectMutation.isPending}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { projectsApi, workflowApi } from "@/lib/api";
import {
  formatDate,
  formatDateTime,
  getStatusColor,
  getStatusLabel,
  getSectionLabel,
} from "@/lib/utils";
import { ProjectStatus, SectionType } from "@/types";
import {
  Pencil,
  Send,
  CheckCircle,
  XCircle,
  ArrowRight,
  Clock,
} from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = Number(params.id);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.get(projectId),
    enabled: !isNaN(projectId),
  });

  const { data: history } = useQuery({
    queryKey: ["project-history", projectId],
    queryFn: () => workflowApi.getHistory(projectId),
    enabled: !isNaN(projectId),
  });

  const submitMutation = useMutation({
    mutationFn: () => workflowApi.submit(projectId, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project-history", projectId] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header title="Loading..." />
        <div className="flex-1 p-6">
          <p className="text-muted-foreground">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col">
        <Header title="Project Not Found" />
        <div className="flex-1 p-6">
          <p className="text-muted-foreground">The project could not be found.</p>
        </div>
      </div>
    );
  }

  const canEdit =
    project.status === ProjectStatus.DRAFT ||
    project.status === ProjectStatus.CHANGES_REQUESTED;

  const canSubmit =
    (project.status === ProjectStatus.DRAFT ||
      project.status === ProjectStatus.CHANGES_REQUESTED) &&
    project.completion_percentage === 100;

  const renderSectionContent = (sectionType: SectionType) => {
    const section = project.sections.find((s) => s.section_type === sectionType);
    if (!section || Object.keys(section.content).length === 0) {
      return (
        <p className="text-muted-foreground italic">
          No content yet. Edit the project to add content.
        </p>
      );
    }

    const content = section.content;

    switch (sectionType) {
      case SectionType.OVERVIEW:
        return (
          <div className="space-y-4">
            {content.problem_statement && (
              <div>
                <h4 className="font-medium mb-1">Problem Statement</h4>
                <p className="text-muted-foreground">{content.problem_statement}</p>
              </div>
            )}
            {content.proposed_solution && (
              <div>
                <h4 className="font-medium mb-1">Proposed Solution</h4>
                <p className="text-muted-foreground">{content.proposed_solution}</p>
              </div>
            )}
            {content.target_integration && (
              <div>
                <h4 className="font-medium mb-1">Target Integration</h4>
                <p className="text-muted-foreground">{content.target_integration}</p>
              </div>
            )}
            {content.business_justification && (
              <div>
                <h4 className="font-medium mb-1">Business Justification</h4>
                <p className="text-muted-foreground">{content.business_justification}</p>
              </div>
            )}
          </div>
        );

      case SectionType.OBJECTIVES:
        return content.objectives?.length > 0 ? (
          <div className="space-y-4">
            {content.objectives.map((obj: any, i: number) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">{obj.category}</Badge>
                  <Badge
                    className={
                      obj.priority === "high"
                        ? "bg-red-100 text-red-800"
                        : obj.priority === "medium"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }
                  >
                    {obj.priority}
                  </Badge>
                </div>
                <p className="mb-2">{obj.description}</p>
                {obj.success_metrics?.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium">Success Metrics:</h5>
                    <ul className="list-disc list-inside text-sm text-muted-foreground">
                      {obj.success_metrics.map((m: string, j: number) => (
                        <li key={j}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground italic">No objectives defined</p>
        );

      case SectionType.KEY_COMPONENTS:
        return (
          <div className="space-y-4">
            {content.ai_framework?.name && (
              <div>
                <h4 className="font-medium">AI Framework</h4>
                <p className="text-muted-foreground">
                  {content.ai_framework.name} {content.ai_framework.version}
                </p>
                {content.ai_framework.justification && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {content.ai_framework.justification}
                  </p>
                )}
              </div>
            )}
            {content.llm_provider?.provider && (
              <div>
                <h4 className="font-medium">LLM Provider</h4>
                <p className="text-muted-foreground">
                  {content.llm_provider.provider}
                  {content.llm_provider.models?.length > 0 &&
                    ` - ${content.llm_provider.models.join(", ")}`}
                </p>
              </div>
            )}
            {content.plugins?.length > 0 && (
              <div>
                <h4 className="font-medium">Plugins</h4>
                <div className="space-y-2">
                  {content.plugins.map((p: any, i: number) => (
                    <div key={i} className="text-sm">
                      <span className="font-medium">{p.name}</span>: {p.purpose}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {content.data_sources?.length > 0 && (
              <div>
                <h4 className="font-medium">Data Sources</h4>
                <div className="flex flex-wrap gap-2">
                  {content.data_sources.map((ds: any, i: number) => (
                    <Badge key={i} variant="outline">
                      {ds.name} ({ds.sensitivity})
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case SectionType.DATA_FLOW:
        return (
          <div className="space-y-4">
            {content.system_prompt && (
              <div>
                <h4 className="font-medium">System Prompt</h4>
                <pre className="text-sm bg-muted p-4 rounded-lg overflow-auto whitespace-pre-wrap">
                  {content.system_prompt}
                </pre>
              </div>
            )}
            {content.interaction_flow?.length > 0 && (
              <div>
                <h4 className="font-medium">Interaction Flow</h4>
                <div className="space-y-2">
                  {content.interaction_flow.map((step: any, i: number) => (
                    <div key={i} className="flex items-start gap-4 border-l-2 pl-4">
                      <span className="font-medium">{step.step}.</span>
                      <div>
                        <span className="font-medium">{step.actor}</span> -{" "}
                        {step.action}
                        {step.description && (
                          <p className="text-sm text-muted-foreground">
                            {step.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case SectionType.SECURITY_GOVERNANCE:
        return (
          <div className="space-y-4">
            {content.authentication && (
              <div>
                <h4 className="font-medium">Authentication</h4>
                <p className="text-muted-foreground">
                  Method: {content.authentication.method || "Not specified"}
                  {content.authentication.sso_required && " (SSO Required)"}
                </p>
              </div>
            )}
            {content.data_privacy && (
              <div>
                <h4 className="font-medium">Data Privacy</h4>
                <p className="text-muted-foreground">
                  {content.data_privacy.pii_handling || "Not specified"}
                </p>
                {content.data_privacy.retention && (
                  <p className="text-sm text-muted-foreground">
                    Retention: {content.data_privacy.retention}
                  </p>
                )}
              </div>
            )}
            {content.model_validation && (
              <div>
                <h4 className="font-medium">Model Validation</h4>
                <ul className="text-muted-foreground">
                  <li>
                    Output Filtering:{" "}
                    {content.model_validation.output_filtering ? "Yes" : "No"}
                  </li>
                  <li>
                    Human-in-Loop:{" "}
                    {content.model_validation.human_in_loop ? "Yes" : "No"}
                  </li>
                </ul>
              </div>
            )}
          </div>
        );

      case SectionType.ARCHITECTURE_DIAGRAM:
        return (
          <div className="space-y-4">
            {content.diagrams?.length > 0 ? (
              content.diagrams.map((d: any, i: number) => (
                <div key={i} className="border rounded-lg p-4">
                  <h4 className="font-medium">{d.title}</h4>
                  <Badge variant="outline" className="mb-2">
                    {d.type}
                  </Badge>
                  {d.description && (
                    <p className="text-sm text-muted-foreground">{d.description}</p>
                  )}
                  {d.file_path && (
                    <p className="text-sm text-blue-600">{d.file_path}</p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-muted-foreground italic">No diagrams added</p>
            )}
            {content.notes && (
              <div>
                <h4 className="font-medium">Notes</h4>
                <p className="text-muted-foreground">{content.notes}</p>
              </div>
            )}
          </div>
        );

      default:
        return <pre>{JSON.stringify(content, null, 2)}</pre>;
    }
  };

  return (
    <div className="flex flex-col">
      <Header title={project.title} />

      <div className="flex-1 p-6 space-y-6">
        {/* Project Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Badge className={getStatusColor(project.status)}>
                    {getStatusLabel(project.status)}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Created {formatDate(project.created_at)}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Progress
                      value={project.completion_percentage}
                      className="w-32"
                    />
                    <span className="text-sm text-muted-foreground">
                      {project.completion_percentage}% complete
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                {canEdit && (
                  <Link href={`/projects/${project.id}/edit`}>
                    <Button variant="outline">
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                )}
                {canSubmit && (
                  <Button
                    onClick={() => submitMutation.mutate()}
                    disabled={submitMutation.isPending}
                  >
                    <Send className="mr-2 h-4 w-4" />
                    Submit for Review
                  </Button>
                )}
                {!canSubmit &&
                  (project.status === ProjectStatus.DRAFT ||
                    project.status === ProjectStatus.CHANGES_REQUESTED) && (
                    <Button disabled variant="outline">
                      Complete all sections to submit
                    </Button>
                  )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue={SectionType.OVERVIEW}>
              <TabsList className="w-full flex-wrap h-auto gap-1 p-1">
                {Object.values(SectionType).map((type) => (
                  <TabsTrigger key={type} value={type} className="text-xs">
                    {getSectionLabel(type)}
                  </TabsTrigger>
                ))}
              </TabsList>
              {Object.values(SectionType).map((type) => (
                <TabsContent key={type} value={type}>
                  <Card>
                    <CardHeader>
                      <CardTitle>{getSectionLabel(type)}</CardTitle>
                    </CardHeader>
                    <CardContent>{renderSectionContent(type)}</CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Review History */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Review History</CardTitle>
              </CardHeader>
              <CardContent>
                {!history || history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No review actions yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {history.map((action, i) => (
                      <div
                        key={action.id}
                        className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0"
                      >
                        <div
                          className={`rounded-full p-1 ${
                            action.action === "APPROVE"
                              ? "bg-green-100"
                              : action.action === "REJECT"
                              ? "bg-red-100"
                              : "bg-blue-100"
                          }`}
                        >
                          {action.action === "APPROVE" ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : action.action === "REJECT" ? (
                            <XCircle className="h-4 w-4 text-red-600" />
                          ) : (
                            <ArrowRight className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {action.action.replace(/_/g, " ")}
                          </p>
                          {action.comment && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {action.comment}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDateTime(action.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

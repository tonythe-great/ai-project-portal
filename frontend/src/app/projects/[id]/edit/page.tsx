"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ProjectWizard } from "@/components/projects/wizard";
import { Button } from "@/components/ui/button";
import { projectsApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";

export default function ProjectEditPage() {
  const params = useParams();
  const projectId = Number(params.id);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.get(projectId),
    enabled: !isNaN(projectId),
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

  return (
    <div className="flex flex-col">
      <Header title={`Edit: ${project.title}`} />

      <div className="flex-1 p-6">
        <div className="mb-6">
          <Link href={`/projects/${project.id}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Project
            </Button>
          </Link>
        </div>

        <ProjectWizard project={project} />
      </div>
    </div>
  );
}

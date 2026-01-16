"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { teamsApi } from "@/lib/api";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { ArrowLeft, Users, FolderKanban } from "lucide-react";

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = Number(params.id);

  const { data: team, isLoading } = useQuery({
    queryKey: ["team", teamId],
    queryFn: () => teamsApi.get(teamId),
    enabled: !isNaN(teamId),
  });

  const { data: projects } = useQuery({
    queryKey: ["team-projects", teamId],
    queryFn: () => teamsApi.getProjects(teamId),
    enabled: !isNaN(teamId),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header title="Loading..." />
        <div className="flex-1 p-6">
          <p className="text-muted-foreground">Loading team...</p>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col">
        <Header title="Team Not Found" />
        <div className="flex-1 p-6">
          <p className="text-muted-foreground">The team could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <Header title={team.name} />

      <div className="flex-1 p-6 space-y-6">
        <Link href="/teams">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Teams
          </Button>
        </Link>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Team Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium">Name</h4>
                <p className="text-muted-foreground">{team.name}</p>
              </div>
              {team.description && (
                <div>
                  <h4 className="text-sm font-medium">Description</h4>
                  <p className="text-muted-foreground">{team.description}</p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium">Slug</h4>
                <p className="text-muted-foreground font-mono text-sm">
                  {team.slug}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Created</h4>
                <p className="text-muted-foreground">
                  {formatDate(team.created_at)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Team Projects */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderKanban className="h-5 w-5" />
                  Team Projects
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!projects || projects.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      No projects for this team yet
                    </p>
                    <Link href="/projects/new">
                      <Button variant="outline">Create a Project</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((project) => (
                      <div
                        key={project.id}
                        className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                      >
                        <div>
                          <Link
                            href={`/projects/${project.id}`}
                            className="font-medium hover:underline"
                          >
                            {project.title}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            Updated {formatDate(project.updated_at)}
                          </p>
                        </div>
                        <Badge className={getStatusColor(project.status)}>
                          {getStatusLabel(project.status)}
                        </Badge>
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

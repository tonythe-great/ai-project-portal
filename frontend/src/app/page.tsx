"use client";

import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/Header";
import { StatsCards, RecentActivityList } from "@/components/dashboard";
import { dashboardApi, projectsApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { ProjectStatus } from "@/types";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: dashboardApi.getStats,
  });

  const { data: activity, isLoading: activityLoading } = useQuery({
    queryKey: ["recent-activity"],
    queryFn: () => dashboardApi.getRecentActivity(10),
  });

  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ["recent-projects"],
    queryFn: () => projectsApi.list({ page_size: 5 }),
  });

  const defaultStats = {
    total_projects: 0,
    drafts: 0,
    in_review: 0,
    approved: 0,
    rejected: 0,
    pending_reviews: 0,
  };

  return (
    <div className="flex flex-col">
      <Header title="Dashboard" />

      <div className="flex-1 space-y-6 p-6">
        <StatsCards stats={stats || defaultStats} />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
            </CardHeader>
            <CardContent>
              {projectsLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : projectsData?.projects.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    No projects yet. Create your first AI project proposal!
                  </p>
                  <Link
                    href="/projects/new"
                    className="text-primary hover:underline"
                  >
                    Create New Project
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {projectsData?.projects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                    >
                      <div className="space-y-1">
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

          <RecentActivityList activities={activity || []} />
        </div>
      </div>
    </div>
  );
}

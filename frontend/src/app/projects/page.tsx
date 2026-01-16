"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { ProjectList } from "@/components/projects";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { projectsApi } from "@/lib/api";
import { ProjectStatus } from "@/types";
import { Plus } from "lucide-react";

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data, isLoading } = useQuery({
    queryKey: ["projects", statusFilter],
    queryFn: () =>
      projectsApi.list({
        status: statusFilter !== "all" ? (statusFilter as ProjectStatus) : undefined,
        page_size: 50,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: projectsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="flex flex-col">
      <Header title="Projects" />

      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value={ProjectStatus.DRAFT}>Draft</SelectItem>
                <SelectItem value={ProjectStatus.SUBMITTED}>Submitted</SelectItem>
                <SelectItem value={ProjectStatus.TECHNICAL_REVIEW}>
                  Technical Review
                </SelectItem>
                <SelectItem value={ProjectStatus.SECURITY_REVIEW}>
                  Security Review
                </SelectItem>
                <SelectItem value={ProjectStatus.CHANGES_REQUESTED}>
                  Changes Requested
                </SelectItem>
                <SelectItem value={ProjectStatus.APPROVED}>Approved</SelectItem>
                <SelectItem value={ProjectStatus.REJECTED}>Rejected</SelectItem>
              </SelectContent>
            </Select>

            {data && (
              <span className="text-sm text-muted-foreground">
                {data.total} project{data.total !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <Link href="/projects/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        ) : (
          <ProjectList
            projects={data?.projects || []}
            onDelete={handleDelete}
          />
        )}
      </div>
    </div>
  );
}

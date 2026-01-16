"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Project, ProjectStatus } from "@/types";
import { Pencil, Eye, Trash2 } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  onDelete?: (id: number) => void;
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const canEdit = project.status === ProjectStatus.DRAFT ||
                  project.status === ProjectStatus.CHANGES_REQUESTED;
  const canDelete = project.status === ProjectStatus.DRAFT;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              <Link
                href={`/projects/${project.id}`}
                className="hover:underline"
              >
                {project.title}
              </Link>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Created {formatDate(project.created_at)}
            </p>
          </div>
          <Badge className={getStatusColor(project.status)}>
            {getStatusLabel(project.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <Link href={`/projects/${project.id}`}>
            <Button variant="outline" size="sm">
              <Eye className="mr-2 h-4 w-4" />
              View
            </Button>
          </Link>
          {canEdit && (
            <Link href={`/projects/${project.id}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </Link>
          )}
          {canDelete && onDelete && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(project.id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

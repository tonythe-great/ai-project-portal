"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { RecentActivity } from "@/types";

interface RecentActivityListProps {
  activities: RecentActivity[];
}

function getActionLabel(action: string): string {
  const labels: Record<string, string> = {
    SUBMIT: "Submitted for review",
    APPROVE: "Approved",
    REQUEST_CHANGES: "Changes requested",
    REJECT: "Rejected",
    MOVE_TO_TECHNICAL: "Moved to technical review",
    MOVE_TO_SECURITY: "Moved to security review",
  };
  return labels[action] || action;
}

function getActionColor(action: string): string {
  const colors: Record<string, string> = {
    SUBMIT: "bg-blue-100 text-blue-800",
    APPROVE: "bg-green-100 text-green-800",
    REQUEST_CHANGES: "bg-yellow-100 text-yellow-800",
    REJECT: "bg-red-100 text-red-800",
    MOVE_TO_TECHNICAL: "bg-purple-100 text-purple-800",
    MOVE_TO_SECURITY: "bg-orange-100 text-orange-800",
  };
  return colors[action] || "bg-gray-100 text-gray-800";
}

export function RecentActivityList({ activities }: RecentActivityListProps) {
  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No recent activity</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
            >
              <div className="space-y-1">
                <Link
                  href={`/projects/${activity.project_id}`}
                  className="font-medium hover:underline"
                >
                  {activity.project_title}
                </Link>
                <div className="flex items-center gap-2">
                  <Badge
                    className={getActionColor(activity.action)}
                    variant="secondary"
                  >
                    {getActionLabel(activity.action)}
                  </Badge>
                </div>
              </div>
              <span className="text-sm text-muted-foreground">
                {formatDateTime(activity.created_at)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

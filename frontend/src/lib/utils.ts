import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ProjectStatus, SectionType } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getStatusColor(status: ProjectStatus): string {
  const colors: Record<ProjectStatus, string> = {
    [ProjectStatus.DRAFT]: "bg-gray-100 text-gray-800",
    [ProjectStatus.SUBMITTED]: "bg-blue-100 text-blue-800",
    [ProjectStatus.TECHNICAL_REVIEW]: "bg-purple-100 text-purple-800",
    [ProjectStatus.SECURITY_REVIEW]: "bg-orange-100 text-orange-800",
    [ProjectStatus.CHANGES_REQUESTED]: "bg-yellow-100 text-yellow-800",
    [ProjectStatus.APPROVED]: "bg-green-100 text-green-800",
    [ProjectStatus.REJECTED]: "bg-red-100 text-red-800",
  };
  return colors[status];
}

export function getStatusLabel(status: ProjectStatus): string {
  const labels: Record<ProjectStatus, string> = {
    [ProjectStatus.DRAFT]: "Draft",
    [ProjectStatus.SUBMITTED]: "Submitted",
    [ProjectStatus.TECHNICAL_REVIEW]: "Technical Review",
    [ProjectStatus.SECURITY_REVIEW]: "Security Review",
    [ProjectStatus.CHANGES_REQUESTED]: "Changes Requested",
    [ProjectStatus.APPROVED]: "Approved",
    [ProjectStatus.REJECTED]: "Rejected",
  };
  return labels[status];
}

export function getSectionLabel(sectionType: SectionType): string {
  const labels: Record<SectionType, string> = {
    [SectionType.OVERVIEW]: "Overview",
    [SectionType.OBJECTIVES]: "Objectives",
    [SectionType.KEY_COMPONENTS]: "Key Components",
    [SectionType.DATA_FLOW]: "Data Flow",
    [SectionType.SECURITY_GOVERNANCE]: "Security & Governance",
    [SectionType.ARCHITECTURE_DIAGRAM]: "Architecture Diagrams",
  };
  return labels[sectionType];
}

export function getSectionOrder(): SectionType[] {
  return [
    SectionType.OVERVIEW,
    SectionType.OBJECTIVES,
    SectionType.KEY_COMPONENTS,
    SectionType.DATA_FLOW,
    SectionType.SECURITY_GOVERNANCE,
    SectionType.ARCHITECTURE_DIAGRAM,
  ];
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { OverviewContent } from "@/types";

interface OverviewFormProps {
  data: Partial<OverviewContent>;
  onChange: (data: OverviewContent) => void;
}

export function OverviewForm({ data, onChange }: OverviewFormProps) {
  const handleChange = (field: keyof OverviewContent, value: string) => {
    onChange({
      problem_statement: data.problem_statement || "",
      proposed_solution: data.proposed_solution || "",
      target_integration: data.target_integration || "",
      business_justification: data.business_justification || "",
      [field]: value,
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="problem_statement">Problem Statement</Label>
        <Textarea
          id="problem_statement"
          value={data.problem_statement || ""}
          onChange={(e) => handleChange("problem_statement", e.target.value)}
          placeholder="Describe the problem or opportunity this AI project addresses..."
          rows={4}
        />
        <p className="text-sm text-muted-foreground">
          What challenge are you trying to solve? Be specific about the current
          pain points.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="proposed_solution">Proposed Solution</Label>
        <Textarea
          id="proposed_solution"
          value={data.proposed_solution || ""}
          onChange={(e) => handleChange("proposed_solution", e.target.value)}
          placeholder="Describe how AI will help solve this problem..."
          rows={4}
        />
        <p className="text-sm text-muted-foreground">
          How will AI/ML capabilities address the problem? What type of AI
          solution are you proposing?
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="target_integration">Target Integration</Label>
        <Input
          id="target_integration"
          value={data.target_integration || ""}
          onChange={(e) => handleChange("target_integration", e.target.value)}
          placeholder="e.g., Internal CRM system, Customer portal, Slack workspace"
        />
        <p className="text-sm text-muted-foreground">
          Where will this AI solution be integrated? What systems will it
          interact with?
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="business_justification">Business Justification</Label>
        <Textarea
          id="business_justification"
          value={data.business_justification || ""}
          onChange={(e) =>
            handleChange("business_justification", e.target.value)
          }
          placeholder="Explain the expected business impact and ROI..."
          rows={4}
        />
        <p className="text-sm text-muted-foreground">
          What are the expected benefits? Include metrics if possible (time
          saved, cost reduction, etc.)
        </p>
      </div>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ObjectivesContent, Objective } from "@/types";
import { Plus, Trash2, X } from "lucide-react";
import { generateId } from "@/lib/utils";

interface ObjectivesFormProps {
  data: Partial<ObjectivesContent>;
  onChange: (data: ObjectivesContent) => void;
}

export function ObjectivesForm({ data, onChange }: ObjectivesFormProps) {
  const objectives = data.objectives || [];

  const addObjective = () => {
    const newObjective: Objective = {
      id: generateId(),
      category: "workflow",
      description: "",
      success_metrics: [],
      priority: "medium",
    };
    onChange({ objectives: [...objectives, newObjective] });
  };

  const updateObjective = (index: number, updates: Partial<Objective>) => {
    const updated = objectives.map((obj, i) =>
      i === index ? { ...obj, ...updates } : obj
    );
    onChange({ objectives: updated });
  };

  const removeObjective = (index: number) => {
    onChange({ objectives: objectives.filter((_, i) => i !== index) });
  };

  const addMetric = (objectiveIndex: number) => {
    const updated = [...objectives];
    updated[objectiveIndex].success_metrics.push("");
    onChange({ objectives: updated });
  };

  const updateMetric = (
    objectiveIndex: number,
    metricIndex: number,
    value: string
  ) => {
    const updated = [...objectives];
    updated[objectiveIndex].success_metrics[metricIndex] = value;
    onChange({ objectives: updated });
  };

  const removeMetric = (objectiveIndex: number, metricIndex: number) => {
    const updated = [...objectives];
    updated[objectiveIndex].success_metrics = updated[
      objectiveIndex
    ].success_metrics.filter((_, i) => i !== metricIndex);
    onChange({ objectives: updated });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Project Objectives</h3>
          <p className="text-sm text-muted-foreground">
            Define the key objectives and success metrics for your AI project.
          </p>
        </div>
        <Button onClick={addObjective} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Objective
        </Button>
      </div>

      {objectives.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-4">
            No objectives defined yet
          </p>
          <Button onClick={addObjective} variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Add Your First Objective
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {objectives.map((objective, index) => (
            <Card key={objective.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h4 className="font-medium">Objective {index + 1}</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeObjective(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={objective.category}
                      onValueChange={(value: Objective["category"]) =>
                        updateObjective(index, { category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="workflow">
                          Workflow Optimization
                        </SelectItem>
                        <SelectItem value="automation">Automation</SelectItem>
                        <SelectItem value="interface">
                          User Interface
                        </SelectItem>
                        <SelectItem value="decision_support">
                          Decision Support
                        </SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={objective.priority}
                      onValueChange={(value: Objective["priority"]) =>
                        updateObjective(index, { priority: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Label>Description</Label>
                  <Textarea
                    value={objective.description}
                    onChange={(e) =>
                      updateObjective(index, { description: e.target.value })
                    }
                    placeholder="Describe this objective in detail..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2 mt-4">
                  <div className="flex items-center justify-between">
                    <Label>Success Metrics</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addMetric(index)}
                    >
                      <Plus className="mr-1 h-3 w-3" />
                      Add Metric
                    </Button>
                  </div>
                  {objective.success_metrics.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No metrics defined
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {objective.success_metrics.map((metric, metricIndex) => (
                        <div
                          key={metricIndex}
                          className="flex items-center gap-2"
                        >
                          <Input
                            value={metric}
                            onChange={(e) =>
                              updateMetric(index, metricIndex, e.target.value)
                            }
                            placeholder="e.g., Reduce response time by 50%"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeMetric(index, metricIndex)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

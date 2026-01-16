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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArchitectureDiagramContent, Diagram } from "@/types";
import { Plus, Trash2, Upload } from "lucide-react";
import { generateId } from "@/lib/utils";

interface ArchitectureDiagramFormProps {
  data: Partial<ArchitectureDiagramContent>;
  onChange: (data: ArchitectureDiagramContent) => void;
}

export function ArchitectureDiagramForm({
  data,
  onChange,
}: ArchitectureDiagramFormProps) {
  const diagrams = data.diagrams || [];
  const notes = data.notes || "";

  const updateData = (updates: Partial<ArchitectureDiagramContent>) => {
    onChange({
      diagrams,
      notes,
      ...updates,
    });
  };

  const addDiagram = () => {
    const newDiagram: Diagram = {
      id: generateId(),
      title: "",
      type: "system",
      file_path: "",
      description: "",
    };
    updateData({ diagrams: [...diagrams, newDiagram] });
  };

  const updateDiagram = (index: number, updates: Partial<Diagram>) => {
    const updated = diagrams.map((d, i) =>
      i === index ? { ...d, ...updates } : d
    );
    updateData({ diagrams: updated });
  };

  const removeDiagram = (index: number) => {
    updateData({ diagrams: diagrams.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Architecture Diagrams</CardTitle>
          <Button onClick={addDiagram} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Diagram
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Add architecture diagrams to illustrate your AI system design. You
            can reference external diagram files or provide URLs to diagrams
            hosted elsewhere.
          </p>

          {diagrams.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                No diagrams added yet
              </p>
              <Button onClick={addDiagram} variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Diagram
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {diagrams.map((diagram, index) => (
                <div key={diagram.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium">Diagram {index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDiagram(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={diagram.title}
                        onChange={(e) =>
                          updateDiagram(index, { title: e.target.value })
                        }
                        placeholder="e.g., System Overview"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Diagram Type</Label>
                      <Select
                        value={diagram.type}
                        onValueChange={(value) =>
                          updateDiagram(index, { type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="system">
                            System Architecture
                          </SelectItem>
                          <SelectItem value="data_flow">Data Flow</SelectItem>
                          <SelectItem value="sequence">
                            Sequence Diagram
                          </SelectItem>
                          <SelectItem value="component">
                            Component Diagram
                          </SelectItem>
                          <SelectItem value="deployment">
                            Deployment Diagram
                          </SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>File Path or URL</Label>
                      <Input
                        value={diagram.file_path}
                        onChange={(e) =>
                          updateDiagram(index, { file_path: e.target.value })
                        }
                        placeholder="e.g., /diagrams/architecture.png or https://..."
                      />
                      <p className="text-sm text-muted-foreground">
                        Enter a file path or URL to your diagram
                      </p>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Description</Label>
                      <Textarea
                        value={diagram.description}
                        onChange={(e) =>
                          updateDiagram(index, { description: e.target.value })
                        }
                        placeholder="Describe what this diagram shows..."
                        rows={2}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => updateData({ notes: e.target.value })}
            placeholder="Add any additional notes about the architecture..."
            rows={4}
          />
        </CardContent>
      </Card>
    </div>
  );
}

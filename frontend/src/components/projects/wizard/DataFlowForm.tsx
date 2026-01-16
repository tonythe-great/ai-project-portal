"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataFlowContent, InteractionStep, PluginInvocation } from "@/types";
import { Plus, Trash2 } from "lucide-react";

interface DataFlowFormProps {
  data: Partial<DataFlowContent>;
  onChange: (data: DataFlowContent) => void;
}

export function DataFlowForm({ data, onChange }: DataFlowFormProps) {
  const systemPrompt = data.system_prompt || "";
  const interactionFlow = data.interaction_flow || [];
  const pluginInvocations = data.plugin_invocations || [];

  const updateData = (updates: Partial<DataFlowContent>) => {
    onChange({
      system_prompt: systemPrompt,
      interaction_flow: interactionFlow,
      plugin_invocations: pluginInvocations,
      ...updates,
    });
  };

  const addStep = () => {
    const newStep: InteractionStep = {
      step: interactionFlow.length + 1,
      actor: "",
      action: "",
      description: "",
    };
    updateData({ interaction_flow: [...interactionFlow, newStep] });
  };

  const updateStep = (index: number, updates: Partial<InteractionStep>) => {
    const updated = interactionFlow.map((s, i) =>
      i === index ? { ...s, ...updates } : s
    );
    updateData({ interaction_flow: updated });
  };

  const removeStep = (index: number) => {
    const updated = interactionFlow
      .filter((_, i) => i !== index)
      .map((s, i) => ({ ...s, step: i + 1 }));
    updateData({ interaction_flow: updated });
  };

  const addInvocation = () => {
    const newInvocation: PluginInvocation = {
      trigger: "",
      plugin: "",
      input: "",
      output: "",
    };
    updateData({ plugin_invocations: [...pluginInvocations, newInvocation] });
  };

  const updateInvocation = (index: number, updates: Partial<PluginInvocation>) => {
    const updated = pluginInvocations.map((inv, i) =>
      i === index ? { ...inv, ...updates } : inv
    );
    updateData({ plugin_invocations: updated });
  };

  const removeInvocation = (index: number) => {
    updateData({
      plugin_invocations: pluginInvocations.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-8">
      {/* System Prompt */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">System Prompt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>AI System Instructions</Label>
            <Textarea
              value={systemPrompt}
              onChange={(e) => updateData({ system_prompt: e.target.value })}
              placeholder="Define the system prompt that will guide the AI's behavior..."
              rows={6}
            />
            <p className="text-sm text-muted-foreground">
              This prompt sets the context and behavior guidelines for the AI
              assistant.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Interaction Flow */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Interaction Flow</CardTitle>
          <Button onClick={addStep} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Step
          </Button>
        </CardHeader>
        <CardContent>
          {interactionFlow.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No interaction steps defined
            </p>
          ) : (
            <div className="space-y-4">
              {interactionFlow.map((step, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium">Step {step.step}</h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeStep(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Actor</Label>
                      <Input
                        value={step.actor}
                        onChange={(e) =>
                          updateStep(index, { actor: e.target.value })
                        }
                        placeholder="e.g., User, AI Assistant, System"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Action</Label>
                      <Input
                        value={step.action}
                        onChange={(e) =>
                          updateStep(index, { action: e.target.value })
                        }
                        placeholder="e.g., Sends message, Processes request"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Description</Label>
                      <Textarea
                        value={step.description}
                        onChange={(e) =>
                          updateStep(index, { description: e.target.value })
                        }
                        placeholder="Describe what happens in this step..."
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

      {/* Plugin Invocations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Plugin Invocations</CardTitle>
          <Button onClick={addInvocation} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Invocation
          </Button>
        </CardHeader>
        <CardContent>
          {pluginInvocations.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No plugin invocations defined
            </p>
          ) : (
            <div className="space-y-4">
              {pluginInvocations.map((inv, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium">Invocation {index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeInvocation(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Trigger</Label>
                      <Input
                        value={inv.trigger}
                        onChange={(e) =>
                          updateInvocation(index, { trigger: e.target.value })
                        }
                        placeholder="e.g., When user asks for email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Plugin</Label>
                      <Input
                        value={inv.plugin}
                        onChange={(e) =>
                          updateInvocation(index, { plugin: e.target.value })
                        }
                        placeholder="e.g., EmailPlugin"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Input</Label>
                      <Textarea
                        value={inv.input}
                        onChange={(e) =>
                          updateInvocation(index, { input: e.target.value })
                        }
                        placeholder="Expected input data..."
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Output</Label>
                      <Textarea
                        value={inv.output}
                        onChange={(e) =>
                          updateInvocation(index, { output: e.target.value })
                        }
                        placeholder="Expected output data..."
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
    </div>
  );
}

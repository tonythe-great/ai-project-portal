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
import { KeyComponentsContent, Plugin, DataSource } from "@/types";
import { Plus, Trash2, X } from "lucide-react";
import { generateId } from "@/lib/utils";

interface KeyComponentsFormProps {
  data: Partial<KeyComponentsContent>;
  onChange: (data: KeyComponentsContent) => void;
}

export function KeyComponentsForm({ data, onChange }: KeyComponentsFormProps) {
  const aiFramework = data.ai_framework || { name: "", version: "", justification: "" };
  const llmProvider = data.llm_provider || { provider: "", models: [] };
  const plugins = data.plugins || [];
  const dataSources = data.data_sources || [];

  const updateFramework = (field: string, value: string) => {
    onChange({
      ai_framework: { ...aiFramework, [field]: value },
      llm_provider: llmProvider,
      plugins,
      data_sources: dataSources,
    });
  };

  const updateLLM = (field: string, value: any) => {
    onChange({
      ai_framework: aiFramework,
      llm_provider: { ...llmProvider, [field]: value },
      plugins,
      data_sources: dataSources,
    });
  };

  const addPlugin = () => {
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins: [...plugins, { name: "", purpose: "", data_access: [] }],
      data_sources: dataSources,
    });
  };

  const updatePlugin = (index: number, updates: Partial<Plugin>) => {
    const updated = plugins.map((p, i) => (i === index ? { ...p, ...updates } : p));
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins: updated,
      data_sources: dataSources,
    });
  };

  const removePlugin = (index: number) => {
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins: plugins.filter((_, i) => i !== index),
      data_sources: dataSources,
    });
  };

  const addDataSource = () => {
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins,
      data_sources: [...dataSources, { name: "", type: "", sensitivity: "internal" as const }],
    });
  };

  const updateDataSource = (index: number, updates: Partial<DataSource>) => {
    const updated = dataSources.map((ds, i) =>
      i === index ? { ...ds, ...updates } : ds
    );
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins,
      data_sources: updated,
    });
  };

  const removeDataSource = (index: number) => {
    onChange({
      ai_framework: aiFramework,
      llm_provider: llmProvider,
      plugins,
      data_sources: dataSources.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-8">
      {/* AI Framework */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI Framework</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Framework Name</Label>
            <Input
              value={aiFramework.name}
              onChange={(e) => updateFramework("name", e.target.value)}
              placeholder="e.g., Semantic Kernel, LangChain"
            />
          </div>
          <div className="space-y-2">
            <Label>Version</Label>
            <Input
              value={aiFramework.version}
              onChange={(e) => updateFramework("version", e.target.value)}
              placeholder="e.g., 1.0.0"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Justification</Label>
            <Textarea
              value={aiFramework.justification}
              onChange={(e) => updateFramework("justification", e.target.value)}
              placeholder="Why was this framework chosen?"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* LLM Provider */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">LLM Provider</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select
              value={llmProvider.provider}
              onValueChange={(value) => updateLLM("provider", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="azure_openai">Azure OpenAI</SelectItem>
                <SelectItem value="anthropic">Anthropic</SelectItem>
                <SelectItem value="google">Google AI</SelectItem>
                <SelectItem value="aws_bedrock">AWS Bedrock</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Models (comma-separated)</Label>
            <Input
              value={llmProvider.models.join(", ")}
              onChange={(e) =>
                updateLLM(
                  "models",
                  e.target.value.split(",").map((m) => m.trim()).filter(Boolean)
                )
              }
              placeholder="e.g., gpt-4, gpt-3.5-turbo"
            />
          </div>
        </CardContent>
      </Card>

      {/* Plugins */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Plugins / Tools</CardTitle>
          <Button onClick={addPlugin} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Plugin
          </Button>
        </CardHeader>
        <CardContent>
          {plugins.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No plugins defined
            </p>
          ) : (
            <div className="space-y-4">
              {plugins.map((plugin, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between mb-4">
                    <h4 className="font-medium">Plugin {index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removePlugin(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input
                        value={plugin.name}
                        onChange={(e) =>
                          updatePlugin(index, { name: e.target.value })
                        }
                        placeholder="e.g., EmailPlugin"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Data Access (comma-separated)</Label>
                      <Input
                        value={plugin.data_access.join(", ")}
                        onChange={(e) =>
                          updatePlugin(index, {
                            data_access: e.target.value
                              .split(",")
                              .map((d) => d.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="e.g., user_emails, calendar"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Purpose</Label>
                      <Textarea
                        value={plugin.purpose}
                        onChange={(e) =>
                          updatePlugin(index, { purpose: e.target.value })
                        }
                        placeholder="What does this plugin do?"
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

      {/* Data Sources */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Data Sources</CardTitle>
          <Button onClick={addDataSource} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Data Source
          </Button>
        </CardHeader>
        <CardContent>
          {dataSources.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No data sources defined
            </p>
          ) : (
            <div className="space-y-4">
              {dataSources.map((ds, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between mb-4">
                    <h4 className="font-medium">Data Source {index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDataSource(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input
                        value={ds.name}
                        onChange={(e) =>
                          updateDataSource(index, { name: e.target.value })
                        }
                        placeholder="e.g., Customer Database"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Input
                        value={ds.type}
                        onChange={(e) =>
                          updateDataSource(index, { type: e.target.value })
                        }
                        placeholder="e.g., SQL, API, File"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sensitivity</Label>
                      <Select
                        value={ds.sensitivity}
                        onValueChange={(value: DataSource["sensitivity"]) =>
                          updateDataSource(index, { sensitivity: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="internal">Internal</SelectItem>
                          <SelectItem value="confidential">Confidential</SelectItem>
                          <SelectItem value="restricted">Restricted</SelectItem>
                        </SelectContent>
                      </Select>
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

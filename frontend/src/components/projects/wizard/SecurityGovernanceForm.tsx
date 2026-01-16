"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { SecurityGovernanceContent } from "@/types";

interface SecurityGovernanceFormProps {
  data: Partial<SecurityGovernanceContent>;
  onChange: (data: SecurityGovernanceContent) => void;
}

// Simple checkbox component since we haven't created one yet
function SimpleCheckbox({
  id,
  checked,
  onCheckedChange,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <input
      type="checkbox"
      id={id}
      checked={checked}
      onChange={(e) => onCheckedChange(e.target.checked)}
      className="h-4 w-4 rounded border-gray-300"
    />
  );
}

export function SecurityGovernanceForm({
  data,
  onChange,
}: SecurityGovernanceFormProps) {
  const authentication = data.authentication || { method: "", sso_required: false };
  const dataPrivacy = data.data_privacy || { pii_handling: "", retention: "" };
  const auditTrails = data.audit_trails || { logging_level: "", retention_period: "" };
  const modelValidation = data.model_validation || {
    output_filtering: false,
    human_in_loop: false,
  };

  const updateData = (updates: Partial<SecurityGovernanceContent>) => {
    onChange({
      authentication,
      data_privacy: dataPrivacy,
      audit_trails: auditTrails,
      model_validation: modelValidation,
      ...updates,
    });
  };

  return (
    <div className="space-y-8">
      {/* Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Authentication</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Authentication Method</Label>
              <Select
                value={authentication.method}
                onValueChange={(value) =>
                  updateData({
                    authentication: { ...authentication, method: value },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oauth2">OAuth 2.0</SelectItem>
                  <SelectItem value="saml">SAML</SelectItem>
                  <SelectItem value="api_key">API Key</SelectItem>
                  <SelectItem value="jwt">JWT</SelectItem>
                  <SelectItem value="none">None (Internal Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 pt-8">
              <SimpleCheckbox
                id="sso_required"
                checked={authentication.sso_required}
                onCheckedChange={(checked) =>
                  updateData({
                    authentication: { ...authentication, sso_required: checked },
                  })
                }
              />
              <Label htmlFor="sso_required">SSO Required</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Data Privacy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>PII Handling</Label>
            <Textarea
              value={dataPrivacy.pii_handling}
              onChange={(e) =>
                updateData({
                  data_privacy: { ...dataPrivacy, pii_handling: e.target.value },
                })
              }
              placeholder="Describe how personally identifiable information will be handled..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Data Retention Policy</Label>
            <Input
              value={dataPrivacy.retention}
              onChange={(e) =>
                updateData({
                  data_privacy: { ...dataPrivacy, retention: e.target.value },
                })
              }
              placeholder="e.g., 90 days, 1 year, indefinite"
            />
          </div>
        </CardContent>
      </Card>

      {/* Audit Trails */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Audit Trails</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Logging Level</Label>
            <Select
              value={auditTrails.logging_level}
              onValueChange={(value) =>
                updateData({
                  audit_trails: { ...auditTrails, logging_level: value },
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="minimal">Minimal</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="detailed">Detailed</SelectItem>
                <SelectItem value="verbose">Verbose (Debug)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Log Retention Period</Label>
            <Input
              value={auditTrails.retention_period}
              onChange={(e) =>
                updateData({
                  audit_trails: { ...auditTrails, retention_period: e.target.value },
                })
              }
              placeholder="e.g., 30 days, 1 year"
            />
          </div>
        </CardContent>
      </Card>

      {/* Model Validation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Model Validation & Safety</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <SimpleCheckbox
              id="output_filtering"
              checked={modelValidation.output_filtering}
              onCheckedChange={(checked) =>
                updateData({
                  model_validation: {
                    ...modelValidation,
                    output_filtering: checked,
                  },
                })
              }
            />
            <div>
              <Label htmlFor="output_filtering">Output Filtering Enabled</Label>
              <p className="text-sm text-muted-foreground">
                Filter AI outputs for inappropriate or sensitive content
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <SimpleCheckbox
              id="human_in_loop"
              checked={modelValidation.human_in_loop}
              onCheckedChange={(checked) =>
                updateData({
                  model_validation: {
                    ...modelValidation,
                    human_in_loop: checked,
                  },
                })
              }
            />
            <div>
              <Label htmlFor="human_in_loop">Human-in-the-Loop Required</Label>
              <p className="text-sm text-muted-foreground">
                Require human review for certain actions or decisions
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

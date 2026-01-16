"use client";

import { useState, useEffect, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { sectionsApi } from "@/lib/api";
import { ProjectWithSections, SectionType, Section } from "@/types";
import { getSectionLabel, getSectionOrder } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight, Save } from "lucide-react";
import { cn } from "@/lib/utils";

import { OverviewForm } from "./OverviewForm";
import { ObjectivesForm } from "./ObjectivesForm";
import { KeyComponentsForm } from "./KeyComponentsForm";
import { DataFlowForm } from "./DataFlowForm";
import { SecurityGovernanceForm } from "./SecurityGovernanceForm";
import { ArchitectureDiagramForm } from "./ArchitectureDiagramForm";

interface ProjectWizardProps {
  project: ProjectWithSections;
}

export function ProjectWizard({ project }: ProjectWizardProps) {
  const queryClient = useQueryClient();
  const sectionOrder = getSectionOrder();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<SectionType, any>>({} as Record<SectionType, any>);
  const [isDirty, setIsDirty] = useState(false);

  // Initialize form data from existing sections
  useEffect(() => {
    const data: Record<SectionType, any> = {} as Record<SectionType, any>;
    project.sections.forEach((section) => {
      data[section.section_type] = section.content;
    });
    setFormData(data);
  }, [project.sections]);

  const currentSectionType = sectionOrder[currentStep];
  const currentSection = project.sections.find(
    (s) => s.section_type === currentSectionType
  );

  const saveMutation = useMutation({
    mutationFn: ({
      sectionType,
      content,
    }: {
      sectionType: SectionType;
      content: any;
    }) =>
      sectionsApi.update(project.id, sectionType, {
        content,
        is_complete: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", project.id] });
      setIsDirty(false);
    },
  });

  const handleSave = useCallback(() => {
    const content = formData[currentSectionType] || {};
    saveMutation.mutate({ sectionType: currentSectionType, content });
  }, [currentSectionType, formData, saveMutation]);

  const handleNext = () => {
    handleSave();
    if (currentStep < sectionOrder.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (isDirty) {
      handleSave();
    }
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFormChange = (data: any) => {
    setFormData((prev) => ({
      ...prev,
      [currentSectionType]: data,
    }));
    setIsDirty(true);
  };

  const completedSteps = project.sections.filter((s) => s.is_complete).length;
  const progressPercentage = (completedSteps / sectionOrder.length) * 100;

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-6">
      {sectionOrder.map((sectionType, index) => {
        const section = project.sections.find(
          (s) => s.section_type === sectionType
        );
        const isComplete = section?.is_complete || false;
        const isCurrent = index === currentStep;

        return (
          <div key={sectionType} className="flex items-center">
            <button
              onClick={() => {
                if (isDirty) handleSave();
                setCurrentStep(index);
              }}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isComplete
                  ? "border-green-500 bg-green-500 text-white"
                  : "border-muted-foreground/30 text-muted-foreground hover:border-primary"
              )}
            >
              {isComplete && !isCurrent ? (
                <Check className="h-5 w-5" />
              ) : (
                index + 1
              )}
            </button>
            {index < sectionOrder.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-12 lg:w-24",
                  index < currentStep ? "bg-green-500" : "bg-muted"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );

  const renderForm = () => {
    const content = formData[currentSectionType] || {};

    switch (currentSectionType) {
      case SectionType.OVERVIEW:
        return <OverviewForm data={content} onChange={handleFormChange} />;
      case SectionType.OBJECTIVES:
        return <ObjectivesForm data={content} onChange={handleFormChange} />;
      case SectionType.KEY_COMPONENTS:
        return <KeyComponentsForm data={content} onChange={handleFormChange} />;
      case SectionType.DATA_FLOW:
        return <DataFlowForm data={content} onChange={handleFormChange} />;
      case SectionType.SECURITY_GOVERNANCE:
        return (
          <SecurityGovernanceForm data={content} onChange={handleFormChange} />
        );
      case SectionType.ARCHITECTURE_DIAGRAM:
        return (
          <ArchitectureDiagramForm data={content} onChange={handleFormChange} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Progress value={progressPercentage} className="flex-1" />
        <span className="text-sm text-muted-foreground">
          {completedSteps}/{sectionOrder.length} sections complete
        </span>
      </div>

      <Card>
        <CardHeader className="border-b">
          {renderStepIndicator()}
          <h2 className="text-xl font-semibold">
            {getSectionLabel(currentSectionType)}
          </h2>
        </CardHeader>

        <CardContent className="pt-6">{renderForm()}</CardContent>

        <CardFooter className="flex justify-between border-t pt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={saveMutation.isPending || !isDirty}
            >
              <Save className="mr-2 h-4 w-4" />
              {saveMutation.isPending ? "Saving..." : "Save Draft"}
            </Button>

            {currentStep < sectionOrder.length - 1 ? (
              <Button onClick={handleNext}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleSave} disabled={saveMutation.isPending}>
                Complete
                <Check className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ApplicationForm } from "@/app/_components/applications/application-form";
import type { ApplicationFormValues } from "@/app/_components/applications/application-schema";
import { useToast } from "@/app/_components/ui/toast";
import { useApiMutation } from "@/app/hooks/use-api-mutation";

export function ApplicationCreatePage({
  initialValues,
}: {
  initialValues: ApplicationFormValues;
}) {
  const router = useRouter();
  const toast = useToast();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const { mutate: saveApplication, isPending } = useApiMutation<any, ApplicationFormValues>({
    url: "/api/applications",
    method: "POST",
    invalidateKeys: ["applications"],
    successMessage: "Your application has been saved.",
  }, {
    onSuccess: () => {
      toast.success("Data saved", "Your application has been saved.");
      router.push("/applications");
      router.refresh();
    },
    onError: (error) => {
      setSubmissionError(error.message);
      toast.error("Failed to save", error.message || "Unable to save this application. Please try again.");
    }
  });

  async function handleSubmit(values: ApplicationFormValues) {
    if (isPending) {
      return;
    }
    setSubmissionError(null);
    saveApplication(values);
  }

  return (
    <ApplicationForm
      mode="create"
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submissionError={submissionError}
      isSubmitting={isPending}
    />
  );
}

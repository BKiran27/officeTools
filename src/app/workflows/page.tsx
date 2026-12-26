import type { Metadata } from "next";
import { WorkflowStudioClient } from "@/components/workflow-studio-client";

export const metadata: Metadata = {
  title: "Workflow Automation Studio — Chain Browser File Pipelines",
  description:
    "Connect real client-side PDF, image, and spreadsheet operations into reusable, zero-upload automation pipelines.",
};

export default function WorkflowsPage() {
  return <WorkflowStudioClient />;
}

import type { Metadata } from "next";
import { WorkspaceClient } from "@/components/workspace-client";

export const metadata: Metadata = {
  title: "Personal Workspace — officeTools",
  description:
    "Your local-first officeTools workspace with pinned tools, recent activity, saved automation workflows, quick notes, and interface preferences.",
};

export default function WorkspacePage() {
  return <WorkspaceClient />;
}

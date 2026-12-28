import type { Metadata } from "next";
import { AssistantClient } from "@/components/assistant-client";

export const metadata: Metadata = {
  title: "Local Task Assistant — officeTools",
  description:
    "Describe your task and get a real step-by-step workflow of local browser tools. Zero uploads, zero external AI calls.",
};

export default function AssistantPage() {
  return <AssistantClient />;
}

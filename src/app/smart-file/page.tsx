import type { Metadata } from "next";
import { SmartFileClient } from "@/components/smart-file-client";

export const metadata: Metadata = {
  title: "Smart File Engine — Inspect & Route Any File Locally",
  description:
    "Drop any PDF, image, Excel, CSV, JSON, audio, or video file to inspect magic bytes, SHA-256 fingerprint, metadata, and launch compatible browser tools automatically.",
};

export default function SmartFilePage() {
  return <SmartFileClient />;
}

"use client";

import React, { useState } from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

interface CopyButtonProps extends Omit<ButtonProps, "onClick"> {
  text: string;
  label?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  variant = "outline",
  size = "sm",
  className,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied to clipboard", variant: "success" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Copy failed", description: "Please copy manually.", variant: "error" });
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      disabled={!text || props.disabled}
      className={cn(
        "min-w-[76px] transition-all duration-150",
        copied &&
          "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-300",
        className
      )}
      {...props}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      <span>{copied ? "Copied" : label}</span>
    </Button>
  );
}

interface DownloadButtonProps extends Omit<ButtonProps, "onClick"> {
  onDownload: () => void;
  label?: string;
}

export function DownloadButton({
  onDownload,
  label = "Download",
  variant = "outline",
  size = "sm",
  ...props
}: DownloadButtonProps) {
  return (
    <Button variant={variant} size={size} onClick={onDownload} {...props}>
      <Download className="h-3.5 w-3.5" />
      <span>{label}</span>
    </Button>
  );
}

interface ResetButtonProps extends Omit<ButtonProps, "onClick"> {
  onReset: () => void;
  label?: string;
}

export function ResetButton({
  onReset,
  label = "Clear",
  variant = "ghost",
  size = "sm",
  ...props
}: ResetButtonProps) {
  return (
    <Button variant={variant} size={size} onClick={onReset} {...props}>
      <RotateCcw className="h-3.5 w-3.5" />
      <span>{label}</span>
    </Button>
  );
}

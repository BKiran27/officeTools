"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";
import { consumePendingFile } from "@/lib/file-handoff";
import { cn, formatBytes } from "@/lib/utils";

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  label?: string;
  helperText?: string;
  disabled?: boolean;
  className?: string;
}

function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const acceptedTokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (acceptedTokens.length === 0) return true;
  const ext = `.${file.name.split(".").pop()?.toLowerCase() || ""}`;
  const mime = file.type.toLowerCase();
  return acceptedTokens.some((token) => {
    if (token.startsWith(".")) return ext === token;
    if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
    return mime === token;
  });
}

export function FileDropzone({
  onFilesSelected,
  accept,
  multiple = false,
  maxSizeBytes = 100 * 1024 * 1024, // 100 MB default
  label = "Drop files here or click to browse",
  helperText,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const onFilesRef = useRef(onFilesSelected);
  onFilesRef.current = onFilesSelected;

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("handoff") !== "1") return;

    let active = true;
    void (async () => {
      const pending = await consumePendingFile();
      if (!active || !pending) return;
      if (pending.size > maxSizeBytes) {
        setError(`"${pending.name}" exceeds ${formatBytes(maxSizeBytes)} limit.`);
        return;
      }
      if (!fileMatchesAccept(pending, accept)) {
        setError(`"${pending.name}" is not a supported file type for this tool.`);
        return;
      }
      setHandoffNotice(`Loaded "${pending.name}" (${formatBytes(pending.size)}) from Home Drop Box`);
      onFilesRef.current([pending]);
    })();

    return () => {
      active = false;
    };
  }, [accept, disabled, maxSizeBytes]);

  const validateAndEmit = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setHandoffNotice(null);

    const files = Array.from(fileList);
    const valid: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (file.size > maxSizeBytes) {
        errors.push(`"${file.name}" exceeds ${formatBytes(maxSizeBytes)} limit.`);
        continue;
      }
      if (!fileMatchesAccept(file, accept)) {
        errors.push(`"${file.name}" is not a supported file type.`);
        continue;
      }
      valid.push(file);
    }

    if (errors.length > 0) {
      setError(errors[0]);
    }

    if (valid.length > 0) {
      onFilesSelected(multiple ? valid : [valid[0]]);
    }
  };

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (disabled) return;
          validateAndEmit(e.dataTransfer.files);
        }}
        className={cn(
          "group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-9 text-center transition-all duration-200",
          "border-[var(--border-strong)] bg-[var(--bg-page)]/80 hover:border-teal-600/70 hover:bg-teal-50/40",
          "dark:hover:border-teal-400/70 dark:hover:bg-teal-950/20",
          isDragging && "scale-[1.01] border-teal-600 bg-teal-50/70 shadow-sm dark:border-teal-400 dark:bg-teal-950/30",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            validateAndEmit(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-teal-700 shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5 dark:text-teal-400">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        {helperText && (
          <p className="mt-1 text-xs text-[var(--text-muted)]">{helperText}</p>
        )}
        <span className="mt-3 inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
          Stays in browser memory · Never uploaded
        </span>
      </label>

      {handoffNotice && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{handoffNotice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

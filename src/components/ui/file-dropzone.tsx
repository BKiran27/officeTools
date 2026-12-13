"use client";

import React, { useId, useRef, useState } from "react";
import { UploadCloud, AlertCircle } from "lucide-react";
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
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndEmit = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const files = Array.from(fileList);
    const acceptedTokens = accept
      ? accept
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

    const valid: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (file.size > maxSizeBytes) {
        errors.push(`"${file.name}" exceeds ${formatBytes(maxSizeBytes)} limit.`);
        continue;
      }

      if (acceptedTokens.length > 0) {
        const ext = `.${file.name.split(".").pop()?.toLowerCase() || ""}`;
        const mime = file.type.toLowerCase();
        const matches = acceptedTokens.some((token) => {
          if (token.startsWith(".")) return ext === token;
          if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
          return mime === token;
        });

        if (!matches) {
          errors.push(`"${file.name}" is not a supported file type.`);
          continue;
        }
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
          "group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-all duration-150",
          "border-zinc-300 bg-zinc-50/70 hover:border-teal-600 hover:bg-teal-50/40",
          "dark:border-zinc-700 dark:bg-zinc-900/50 dark:hover:border-teal-400 dark:hover:bg-teal-950/20",
          isDragging && "border-teal-600 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/30",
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
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-teal-700 shadow-xs transition-transform duration-150 group-hover:-translate-y-0.5 dark:border-zinc-700 dark:bg-zinc-800 dark:text-teal-400">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {helperText || `Processed 100% locally · Max ${formatBytes(maxSizeBytes, 0)} per file`}
        </p>
      </label>

      {error && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

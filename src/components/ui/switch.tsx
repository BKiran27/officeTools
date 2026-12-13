"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Switch({
  checked,
  onCheckedChange,
  id,
  label,
  description,
  disabled,
}: SwitchProps) {
  const generatedId = React.useId();
  const controlId = id || generatedId;

  return (
    <div className="flex items-center justify-between gap-3">
      {(label || description) && (
        <label htmlFor={controlId} className="cursor-pointer select-none">
          {label && (
            <span className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">{description}</span>
          )}
        </label>
      )}
      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:focus-visible:ring-teal-400 dark:focus-visible:ring-offset-zinc-950",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-teal-700 dark:bg-teal-500" : "bg-zinc-200 dark:bg-zinc-700"
        )}
      >
        <span
          className={cn(
            "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

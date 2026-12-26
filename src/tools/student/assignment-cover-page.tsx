"use client";

import React, { useState } from "react";
import { FileText, Printer } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

type CoverTheme = "classic" | "modern" | "minimal";

export default function AssignmentCoverPageTool() {
  const [theme, setTheme] = useState<CoverTheme>("modern");
  const [university, setUniversity] = useState("National Institute of Technology");
  const [department, setDepartment] = useState("Department of Computer Science & Engineering");
  const [title, setTitle] = useState("Analysis of Graph Shortest-Path Algorithms");
  const [subject, setSubject] = useState("CS301 — Design & Analysis of Algorithms");
  const [studentName, setStudentName] = useState("Aarav Sharma");
  const [rollNo, setRollNo] = useState("21CS042");
  const [semester, setSemester] = useState("5th Semester · Section A");
  const [faculty, setFaculty] = useState("Dr. Meera Kulkarni");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  return (
    <ToolGrid>
      <ToolPanel title="Assignment Details" icon={<FileText className="h-4 w-4" />}>
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">Cover Theme</p>
            <div className="grid grid-cols-3 gap-2">
              {(["modern", "classic", "minimal"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-xs font-medium capitalize",
                    theme === t
                      ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300"
                      : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {[
            ["University / College", university, setUniversity],
            ["Department", department, setDepartment],
            ["Assignment / Report Title", title, setTitle],
            ["Subject / Course Code", subject, setSubject],
            ["Student Name", studentName, setStudentName],
            ["Roll / USN / ID Number", rollNo, setRollNo],
            ["Semester / Section", semester, setSemester],
            ["Submitted To (Faculty)", faculty, setFaculty],
          ].map(([label, val, setter]) => (
            <label key={label as string} className="block text-xs text-zinc-600 dark:text-zinc-400">
              {label as string}
              <input
                type="text"
                value={val as string}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
          ))}
          <label className="block text-xs text-zinc-600 dark:text-zinc-400">
            Submission Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Printable A4 Preview"
        icon={<Printer className="h-4 w-4" />}
        actions={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        }
      >
        <div
          className={cn(
            "mx-auto flex aspect-[210/297] w-full max-w-[440px] flex-col justify-between bg-white p-8 text-center text-zinc-900 shadow-md",
            theme === "classic" && "border-4 border-double border-zinc-800 font-serif",
            theme === "modern" && "border-t-8 border-teal-700",
            theme === "minimal" && "border border-zinc-300"
          )}
        >
          <div className="space-y-1.5 pt-4">
            <h2 className="text-lg font-bold uppercase tracking-wide">{university}</h2>
            <p className="text-xs font-medium text-zinc-600">{department}</p>
          </div>

          <div className="space-y-3 py-6">
            <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-teal-800">
              Assignment Report
            </span>
            <h3 className="text-xl font-bold leading-snug">{title}</h3>
            <p className="text-sm text-zinc-600">{subject}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-zinc-200 pt-5 text-left text-xs">
            <div>
              <p className="font-semibold uppercase tracking-wide text-zinc-500">Submitted By</p>
              <p className="mt-1 font-bold">{studentName}</p>
              <p className="text-zinc-600">{rollNo}</p>
              <p className="text-zinc-600">{semester}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold uppercase tracking-wide text-zinc-500">Submitted To</p>
              <p className="mt-1 font-bold">{faculty}</p>
              <p className="mt-3 text-zinc-500">Date: {date}</p>
            </div>
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}

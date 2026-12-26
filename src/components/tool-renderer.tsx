"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { ToolPanelSkeleton } from "@/components/ui/skeleton";

const loading = () => <ToolPanelSkeleton />;

const TOOL_COMPONENTS: Record<string, ComponentType> = {
  // Documents
  "pdf-merge": dynamic(() => import("@/tools/documents/pdf-merge"), { loading }),
  "pdf-split": dynamic(() => import("@/tools/documents/pdf-split"), { loading }),
  "pdf-rotate": dynamic(() => import("@/tools/documents/pdf-rotate"), { loading }),
  "pdf-page-organizer": dynamic(() => import("@/tools/documents/pdf-page-organizer"), { loading }),
  "pdf-compress": dynamic(() => import("@/tools/documents/pdf-compress"), { loading }),
  "pdf-sign": dynamic(() => import("@/tools/documents/pdf-sign"), { loading }),
  "pdf-watermark": dynamic(() => import("@/tools/documents/pdf-watermark"), { loading }),
  "pdf-signature-inspector": dynamic(() => import("@/tools/documents/pdf-signature-inspector"), { loading }),
  "bulk-pdf-signature-checker": dynamic(() => import("@/tools/documents/bulk-pdf-signature-checker"), { loading }),
  "pdf-viewer": dynamic(() => import("@/tools/documents/pdf-viewer"), { loading }),
  "pdf-metadata": dynamic(() => import("@/tools/documents/pdf-metadata"), { loading }),
  "pdf-page-numbers": dynamic(() => import("@/tools/documents/pdf-page-numbers"), { loading }),
  "pdf-text-extractor": dynamic(() => import("@/tools/documents/pdf-text-extractor"), { loading }),
  "csv-to-pdf": dynamic(() => import("@/tools/documents/csv-to-pdf"), { loading }),
  "pdf-to-images": dynamic(() => import("@/tools/documents/pdf-to-images"), { loading }),
  "images-to-pdf": dynamic(() => import("@/tools/documents/images-to-pdf"), { loading }),
  "docx-converter": dynamic(() => import("@/tools/documents/docx-converter"), { loading }),
  "markdown-to-html": dynamic(() => import("@/tools/documents/markdown-to-html"), { loading }),
  "markdown-preview": dynamic(() => import("@/tools/documents/markdown-preview"), { loading }),
  "redact-pdf": dynamic(() => import("@/tools/documents/redact-pdf"), { loading }),
  "indian-pdf-password-finder": dynamic(() => import("@/tools/documents/indian-pdf-password-finder"), { loading }),
  "pdf-compare": dynamic(() => import("@/tools/documents/pdf-compare"), { loading }),

  // Images
  "image-compress": dynamic(() => import("@/tools/images/image-compress"), { loading }),
  "image-resize": dynamic(() => import("@/tools/images/image-resize"), { loading }),
  "exam-photo-resizer": dynamic(() => import("@/tools/images/exam-photo-resizer"), { loading }),
  "passport-photo-sheet": dynamic(() => import("@/tools/images/passport-photo-sheet"), { loading }),
  "id-masker": dynamic(() => import("@/tools/images/id-masker"), { loading }),
  "image-convert": dynamic(() => import("@/tools/images/image-convert"), { loading }),
  "image-crop": dynamic(() => import("@/tools/images/image-crop"), { loading }),
  "image-round-corners": dynamic(() => import("@/tools/images/image-round-corners"), { loading }),
  "image-filters": dynamic(() => import("@/tools/images/image-filters"), { loading }),
  "image-watermark": dynamic(() => import("@/tools/images/image-watermark"), { loading }),
  "exif-viewer-remover": dynamic(() => import("@/tools/images/exif-viewer-remover"), { loading }),
  "background-color-picker": dynamic(() => import("@/tools/images/background-color-picker"), { loading }),
  "stl-obj-viewer": dynamic(() => import("@/tools/images/stl-obj-viewer"), { loading }),
  "compare-images": dynamic(() => import("@/tools/images/compare-images"), { loading }),
  "favicon-generator": dynamic(() => import("@/tools/images/favicon-generator"), { loading }),
  "photo-collage-maker": dynamic(() => import("@/tools/images/photo-collage-maker"), { loading }),

  // Audio & Video
  "audio-trimmer": dynamic(() => import("@/tools/audio-video/audio-trimmer"), { loading }),
  "audio-merger": dynamic(() => import("@/tools/audio-video/audio-merger"), { loading }),
  "audio-speed-changer": dynamic(() => import("@/tools/audio-video/audio-speed-changer"), { loading }),
  "audio-to-wav": dynamic(() => import("@/tools/audio-video/audio-to-wav"), { loading }),
  "video-frame-extractor": dynamic(() => import("@/tools/audio-video/video-frame-extractor"), { loading }),
  "video-to-gif": dynamic(() => import("@/tools/audio-video/video-to-gif"), { loading }),

  // Text & Writing
  "word-counter": dynamic(() => import("@/tools/text/word-counter"), { loading }),
  "reading-time-estimator": dynamic(() => import("@/tools/text/reading-time-estimator"), { loading }),
  "case-converter": dynamic(() => import("@/tools/text/case-converter"), { loading }),
  "remove-duplicate-lines": dynamic(() => import("@/tools/text/remove-duplicate-lines"), { loading }),
  "sort-lines": dynamic(() => import("@/tools/text/sort-lines"), { loading }),
  "find-and-replace": dynamic(() => import("@/tools/text/find-and-replace"), { loading }),
  "text-cleaner": dynamic(() => import("@/tools/text/text-cleaner"), { loading }),
  "text-diff": dynamic(() => import("@/tools/text/text-diff"), { loading }),
  "text-extractor": dynamic(() => import("@/tools/text/text-extractor"), { loading }),
  "online-notepad": dynamic(() => import("@/tools/text/online-notepad"), { loading }),
  "text-to-speech": dynamic(() => import("@/tools/text/text-to-speech"), { loading }),
  "speech-to-text": dynamic(() => import("@/tools/text/speech-to-text"), { loading }),
  "subtitle-converter": dynamic(() => import("@/tools/text/subtitle-converter"), { loading }),
  "lorem-ipsum": dynamic(() => import("@/tools/text/lorem-ipsum"), { loading }),

  // Developer
  "json-formatter": dynamic(() => import("@/tools/developer/json-formatter"), { loading }),
  "sql-formatter": dynamic(() => import("@/tools/developer/sql-formatter"), { loading }),
  "xml-to-json": dynamic(() => import("@/tools/developer/xml-to-json"), { loading }),
  "edi-hl7-viewer": dynamic(() => import("@/tools/developer/edi-hl7-viewer"), { loading }),
  base64: dynamic(() => import("@/tools/developer/base64"), { loading }),
  "url-encoder": dynamic(() => import("@/tools/developer/url-encoder"), { loading }),
  "html-entities": dynamic(() => import("@/tools/developer/html-entities"), { loading }),
  "uuid-generator": dynamic(() => import("@/tools/developer/uuid-generator"), { loading }),
  "hash-generator": dynamic(() => import("@/tools/developer/hash-generator"), { loading }),
  "jwt-decoder": dynamic(() => import("@/tools/developer/jwt-decoder"), { loading }),
  "unix-timestamp": dynamic(() => import("@/tools/developer/unix-timestamp"), { loading }),
  "cron-explainer": dynamic(() => import("@/tools/developer/cron-explainer"), { loading }),
  "regex-tester": dynamic(() => import("@/tools/developer/regex-tester"), { loading }),
  "file-type-checker": dynamic(() => import("@/tools/developer/file-type-checker"), { loading }),
  "seo-meta-generator": dynamic(() => import("@/tools/developer/seo-meta-generator"), { loading }),
  "color-converter": dynamic(() => import("@/tools/developer/color-converter"), { loading }),
  "yaml-json-converter": dynamic(() => import("@/tools/developer/yaml-json-converter"), { loading }),
  "ipv4-subnet-calculator": dynamic(() => import("@/tools/developer/ipv4-subnet-calculator"), { loading }),
  "css-gradient-shadow-generator": dynamic(() => import("@/tools/developer/css-gradient-shadow-generator"), { loading }),

  // Calculators & Converters
  "unit-converter": dynamic(() => import("@/tools/calculators/unit-converter"), { loading }),
  "percentage-calculator": dynamic(() => import("@/tools/calculators/percentage-calculator"), { loading }),
  "age-calculator": dynamic(() => import("@/tools/calculators/age-calculator"), { loading }),
  "date-difference-calculator": dynamic(() => import("@/tools/calculators/date-difference-calculator"), { loading }),
  "loan-emi-calculator": dynamic(() => import("@/tools/calculators/loan-emi-calculator"), { loading }),
  "sip-calculator": dynamic(() => import("@/tools/calculators/sip-calculator"), { loading }),
  "fd-rd-calculator": dynamic(() => import("@/tools/calculators/fd-rd-calculator"), { loading }),
  "gst-vat-calculator": dynamic(() => import("@/tools/calculators/gst-vat-calculator"), { loading }),
  "income-tax-regime-calculator": dynamic(() => import("@/tools/calculators/income-tax-regime-calculator"), { loading }),
  "discount-calculator": dynamic(() => import("@/tools/calculators/discount-calculator"), { loading }),
  "overtime-salary-calculator": dynamic(() => import("@/tools/calculators/overtime-salary-calculator"), { loading }),
  "cbm-calculator": dynamic(() => import("@/tools/calculators/cbm-calculator"), { loading }),
  "three-d-print-calculator": dynamic(() => import("@/tools/calculators/three-d-print-calculator"), { loading }),
  "concrete-volume-calculator": dynamic(() => import("@/tools/calculators/concrete-volume-calculator"), { loading }),
  "tip-splitter": dynamic(() => import("@/tools/calculators/tip-splitter"), { loading }),
  "ppf-nps-ssy-calculator": dynamic(() => import("@/tools/calculators/ppf-nps-ssy-calculator"), { loading }),
  "salary-gratuity-calculator": dynamic(() => import("@/tools/calculators/salary-gratuity-calculator"), { loading }),
  "profit-margin-breakeven-calculator": dynamic(() => import("@/tools/calculators/profit-margin-breakeven-calculator"), { loading }),

  // Data & Spreadsheets
  "csv-to-json": dynamic(() => import("@/tools/data/csv-to-json"), { loading }),
  "json-to-csv": dynamic(() => import("@/tools/data/json-to-csv"), { loading }),
  "csv-viewer-sorter": dynamic(() => import("@/tools/data/csv-viewer-sorter"), { loading }),
  "excel-to-csv": dynamic(() => import("@/tools/data/excel-to-csv"), { loading }),
  "excel-formula-generator": dynamic(() => import("@/tools/data/excel-formula-generator"), { loading }),
  "excel-data-cleaner": dynamic(() => import("@/tools/data/excel-data-cleaner"), { loading }),
  "excel-comparison-tool": dynamic(() => import("@/tools/data/excel-comparison-tool"), { loading }),
  "excel-sheet-merger": dynamic(() => import("@/tools/data/excel-sheet-merger"), { loading }),
  "excel-to-pdf": dynamic(() => import("@/tools/data/excel-to-pdf"), { loading }),
  "excel-to-json": dynamic(() => import("@/tools/data/excel-to-json"), { loading }),
  "json-to-excel": dynamic(() => import("@/tools/data/json-to-excel"), { loading }),
  "column-splitter": dynamic(() => import("@/tools/data/column-splitter"), { loading }),
  "column-merger": dynamic(() => import("@/tools/data/column-merger"), { loading }),
  "spreadsheet-bulk-find-replace": dynamic(() => import("@/tools/data/spreadsheet-bulk-find-replace"), { loading }),
  "spreadsheet-formatter": dynamic(() => import("@/tools/data/spreadsheet-formatter"), { loading }),
  "random-spreadsheet-generator": dynamic(() => import("@/tools/data/random-spreadsheet-generator"), { loading }),
  "csv-data-visualizer": dynamic(() => import("@/tools/data/csv-data-visualizer"), { loading }),
  "pivot-table-helper": dynamic(() => import("@/tools/data/pivot-table-helper"), { loading }),

  // Generators & Business
  "invoice-generator": dynamic(() => import("@/tools/generators/invoice-generator"), { loading }),
  "quotation-generator": dynamic(() => import("@/tools/generators/quotation-generator"), { loading }),
  "business-letter-generator": dynamic(() => import("@/tools/generators/business-letter-generator"), { loading }),
  "checklist-generator": dynamic(() => import("@/tools/generators/checklist-generator"), { loading }),
  "qr-code-generator": dynamic(() => import("@/tools/generators/qr-code-generator"), { loading }),
  "barcode-generator": dynamic(() => import("@/tools/generators/barcode-generator"), { loading }),
  "password-generator": dynamic(() => import("@/tools/generators/password-generator"), { loading }),
  "random-number-picker": dynamic(() => import("@/tools/generators/random-number-picker"), { loading }),
  "wifi-vcard-qr-generator": dynamic(() => import("@/tools/generators/wifi-vcard-qr-generator"), { loading }),
  "receipt-voucher-generator": dynamic(() => import("@/tools/generators/receipt-voucher-generator"), { loading }),
  "privacy-terms-policy-generator": dynamic(() => import("@/tools/generators/privacy-terms-policy-generator"), { loading }),
  "expense-tracker": dynamic(() => import("@/tools/business/expense-tracker"), { loading }),
  "budget-planner": dynamic(() => import("@/tools/business/budget-planner"), { loading }),
  "cash-flow-planner": dynamic(() => import("@/tools/business/cash-flow-planner"), { loading }),
  "business-card-generator": dynamic(() => import("@/tools/business/business-card-generator"), { loading }),
  "org-chart-maker": dynamic(() => import("@/tools/business/org-chart-maker"), { loading }),
  "business-proposal-generator": dynamic(() => import("@/tools/business/business-proposal-generator"), { loading }),
  "purchase-requisition-generator": dynamic(() => import("@/tools/business/purchase-requisition-generator"), { loading }),
  "delivery-challan-generator": dynamic(() => import("@/tools/business/delivery-challan-generator"), { loading }),
  "work-order-generator": dynamic(() => import("@/tools/business/work-order-generator"), { loading }),
  "payment-reminder-generator": dynamic(() => import("@/tools/business/payment-reminder-generator"), { loading }),

  // HR & Employees
  "employee-id-card-generator": dynamic(() => import("@/tools/hr/employee-id-card-generator"), { loading }),
  "payslip-generator": dynamic(() => import("@/tools/hr/payslip-generator"), { loading }),
  "attendance-calculator": dynamic(() => import("@/tools/hr/attendance-calculator"), { loading }),
  "leave-management-calculator": dynamic(() => import("@/tools/hr/leave-management-calculator"), { loading }),
  "shift-schedule-generator": dynamic(() => import("@/tools/hr/shift-schedule-generator"), { loading }),
  "work-experience-calculator": dynamic(() => import("@/tools/hr/work-experience-calculator"), { loading }),
  "notice-period-calculator": dynamic(() => import("@/tools/hr/notice-period-calculator"), { loading }),
  "employee-onboarding-checklist": dynamic(() => import("@/tools/hr/employee-onboarding-checklist"), { loading }),
  "interview-evaluation-form": dynamic(() => import("@/tools/hr/interview-evaluation-form"), { loading }),
  "performance-appraisal-form": dynamic(() => import("@/tools/hr/performance-appraisal-form"), { loading }),
  "employee-database-template": dynamic(() => import("@/tools/hr/employee-database-template"), { loading }),
  "working-days-calculator": dynamic(() => import("@/tools/hr/working-days-calculator"), { loading }),

  // Meetings & Teams
  "meeting-agenda-generator": dynamic(() => import("@/tools/meetings/meeting-agenda-generator"), { loading }),
  "meeting-minutes-generator": dynamic(() => import("@/tools/meetings/meeting-minutes-generator"), { loading }),
  "action-item-tracker": dynamic(() => import("@/tools/meetings/action-item-tracker"), { loading }),
  "project-timeline-maker": dynamic(() => import("@/tools/meetings/project-timeline-maker"), { loading }),
  "work-hours-calculator": dynamic(() => import("@/tools/meetings/work-hours-calculator"), { loading }),
  "deadline-calculator": dynamic(() => import("@/tools/meetings/deadline-calculator"), { loading }),
  "team-task-planner": dynamic(() => import("@/tools/meetings/team-task-planner"), { loading }),
  "decision-matrix": dynamic(() => import("@/tools/meetings/decision-matrix"), { loading }),
  "raci-matrix-generator": dynamic(() => import("@/tools/meetings/raci-matrix-generator"), { loading }),
  "project-status-report-generator": dynamic(() => import("@/tools/meetings/project-status-report-generator"), { loading }),
  "team-randomizer": dynamic(() => import("@/tools/meetings/team-randomizer"), { loading }),
  "pomodoro-timer": dynamic(() => import("@/tools/meetings/pomodoro-timer"), { loading }),

  // Email & Communication
  "email-signature-generator": dynamic(() => import("@/tools/communication/email-signature-generator"), { loading }),
  "professional-email-generator": dynamic(() => import("@/tools/communication/professional-email-generator"), { loading }),
  "follow-up-email-generator": dynamic(() => import("@/tools/communication/follow-up-email-generator"), { loading }),
  "meeting-invitation-generator": dynamic(() => import("@/tools/communication/meeting-invitation-generator"), { loading }),
  "business-announcement-generator": dynamic(() => import("@/tools/communication/business-announcement-generator"), { loading }),
  "internal-memo-generator": dynamic(() => import("@/tools/communication/internal-memo-generator"), { loading }),
  "professional-notice-generator": dynamic(() => import("@/tools/communication/professional-notice-generator"), { loading }),
  "thank-you-email-generator": dynamic(() => import("@/tools/communication/thank-you-email-generator"), { loading }),
  "apology-email-generator": dynamic(() => import("@/tools/communication/apology-email-generator"), { loading }),

  // Screenshot Studio
  "screenshot-studio": dynamic(() => import("@/tools/images/screenshot-studio"), { loading }),

  // Developer Studio Extras
  "json-to-typescript": dynamic(() => import("@/tools/developer/json-to-typescript"), { loading }),
  "api-request-builder": dynamic(() => import("@/tools/developer/api-request-builder"), { loading }),

  // Student Hub
  "cgpa-sgpa-calculator": dynamic(() => import("@/tools/student/cgpa-sgpa-calculator"), { loading }),
  "marks-needed-calculator": dynamic(() => import("@/tools/student/marks-needed-calculator"), { loading }),
  "flashcards-study-tool": dynamic(() => import("@/tools/student/flashcards-study-tool"), { loading }),
  "exam-countdown-planner": dynamic(() => import("@/tools/student/exam-countdown-planner"), { loading }),
  "timetable-generator": dynamic(() => import("@/tools/student/timetable-generator"), { loading }),
  "assignment-cover-page": dynamic(() => import("@/tools/student/assignment-cover-page"), { loading }),
  "habit-streak-tracker": dynamic(() => import("@/tools/student/habit-streak-tracker"), { loading }),

  // Engineering Lab
  "logic-gate-simulator": dynamic(() => import("@/tools/engineering/logic-gate-simulator"), { loading }),
  "kmap-boolean-solver": dynamic(() => import("@/tools/engineering/kmap-boolean-solver"), { loading }),
  "resistor-color-code": dynamic(() => import("@/tools/engineering/resistor-color-code"), { loading }),
  "sorting-algorithm-visualizer": dynamic(() => import("@/tools/engineering/sorting-algorithm-visualizer"), { loading }),
  "cpu-scheduling-simulator": dynamic(() => import("@/tools/engineering/cpu-scheduling-simulator"), { loading }),
  "beam-sfd-bmd-calculator": dynamic(() => import("@/tools/engineering/beam-sfd-bmd-calculator"), { loading }),
  "fourier-series-visualizer": dynamic(() => import("@/tools/engineering/fourier-series-visualizer"), { loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const Component = TOOL_COMPONENTS[slug];
  if (!Component) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300">
        Tool implementation not found for &ldquo;{slug}&rdquo;.
      </div>
    );
  }
  return <Component />;
}

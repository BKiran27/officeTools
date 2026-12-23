"use client";

export interface ParsedWorkbook {
  fileName: string;
  sheetNames: string[];
  sheets: Record<string, string[][]>;
}

/**
 * Dynamically imports SheetJS (xlsx) and parses .xlsx/.xls/.ods/.csv into
 * uniform string[][] row matrices so tools stay lean on initial bundle load.
 */
export async function parseSpreadsheetFile(file: File): Promise<ParsedWorkbook> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array", cellDates: false });
  const sheets: Record<string, string[][]> = {};
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    const aoa = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: "",
      raw: false,
    });
    sheets[name] = aoa.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : []
    );
  }
  return {
    fileName: file.name,
    sheetNames: wb.SheetNames,
    sheets,
  };
}

export function rowsToObjects(rows: string[][]): {
  headers: string[];
  records: Record<string, string>[];
} {
  if (rows.length === 0) return { headers: [], records: [] };
  const rawHeaders = rows[0].map((h, i) => h.trim() || `Column_${i + 1}`);
  const seen = new Map<string, number>();
  const headers = rawHeaders.map((h) => {
    const count = seen.get(h) || 0;
    seen.set(h, count + 1);
    return count === 0 ? h : `${h}_${count + 1}`;
  });
  const records = rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = String(row[i] ?? "");
    });
    return obj;
  });
  return { headers, records };
}

export function rowsToCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const val = String(cell ?? "");
          if (/[",\n\r]/.test(val)) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(",")
    )
    .join("\n");
}

export async function exportWorkbookXlsx(
  sheets: Record<string, (string | number | boolean | null)[][]>,
  fileName: string
): Promise<void> {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();
  for (const [sheetName, rows] of Object.entries(sheets)) {
    const safeName = sheetName.slice(0, 31).replace(/[\\/?*[\]:]/g, "_") || "Sheet1";
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, safeName);
  }
  const outName = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
  XLSX.writeFile(wb, outName);
}

export function downloadCsvFile(rows: string[][], fileName: string): void {
  const csv = rowsToCsv(rows);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function colIndexToLetter(index: number): string {
  let col = "";
  let n = index;
  while (n >= 0) {
    col = String.fromCharCode((n % 26) + 65) + col;
    n = Math.floor(n / 26) - 1;
  }
  return col;
}

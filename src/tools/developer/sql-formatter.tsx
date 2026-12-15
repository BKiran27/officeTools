"use client";

import React, { useMemo, useState } from "react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

const SAMPLE_SQL = `select u.id, u.email, count(o.id) as total_orders from users u left join orders o on o.user_id = u.id where u.active = 1 group by u.id, u.email order by total_orders desc limit 25;`;

const KEYWORDS = [
  "SELECT", "FROM", "WHERE", "AND", "OR", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN",
  "FULL JOIN", "JOIN", "ON", "GROUP BY", "HAVING", "ORDER BY", "LIMIT", "OFFSET",
  "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "AS",
  "DISTINCT", "CASE", "WHEN", "THEN", "ELSE", "END", "IN", "NOT", "NULL", "IS",
  "ASC", "DESC", "UNION", "UNION ALL",
];

function formatSql(sql: string, uppercase: boolean, minify: boolean): string {
  let clean = sql.replace(/\s+/g, " ").trim();
  if (!clean) return "";

  if (uppercase) {
    KEYWORDS.forEach((kw) => {
      const re = new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi");
      clean = clean.replace(re, kw);
    });
  }

  if (minify) return clean;

  const breakClauses = [
    "SELECT", "FROM", "WHERE", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL JOIN",
    "JOIN", "GROUP BY", "HAVING", "ORDER BY", "LIMIT", "OFFSET", "VALUES", "SET",
    "UNION ALL", "UNION",
  ];

  breakClauses.forEach((kw) => {
    const re = new RegExp(`\\s+(${kw})\\b`, "gi");
    clean = clean.replace(re, (_, matched: string) => `\n${uppercase ? matched.toUpperCase() : matched}`);
  });

  clean = clean.replace(/\s+(AND|OR)\b/gi, (_, m: string) => `\n  ${uppercase ? m.toUpperCase() : m}`);
  clean = clean.replace(/,\s*/g, ",\n  ");
  return clean;
}

export default function SqlFormatterTool() {
  const [input, setInput] = useState(SAMPLE_SQL);
  const [uppercase, setUppercase] = useState(true);
  const [minify, setMinify] = useState(false);

  const output = useMemo(() => formatSql(input, uppercase, minify), [input, uppercase, minify]);

  return (
    <ToolGrid>
      <ToolPanel
        title="SQL Query Input"
        actions={<ResetButton onReset={() => setInput("")} disabled={!input} />}
      >
        <div className="space-y-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste SQL query..."
            className="min-h-[240px] font-mono text-xs"
          />
          <div className="space-y-2.5 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
            <Switch checked={uppercase} onCheckedChange={setUppercase} label="Uppercase SQL keywords" />
            <Switch checked={minify} onCheckedChange={setMinify} label="Minify to single line" />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Formatted SQL"
        actions={
          <div className="flex gap-2">
            <CopyButton text={output} />
            <DownloadButton label=".sql" disabled={!output} onDownload={() => downloadText(output, "query.sql")} />
          </div>
        }
      >
        <Textarea
          readOnly
          value={output}
          className="min-h-[340px] bg-zinc-50 font-mono text-xs leading-relaxed dark:bg-zinc-950"
        />
      </ToolPanel>
    </ToolGrid>
  );
}

"use client";

import React, { useState } from "react";
import { Shuffle } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/action-buttons";

function cryptoShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  const buf = new Uint32Array(1);
  for (let i = copy.length - 1; i > 0; i--) {
    crypto.getRandomValues(buf);
    const j = buf[0] % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function TeamRandomizerTool() {
  const [namesText, setNamesText] = useState("Aarav\nPriya\nKabir\nMeera\nRohan\nAnanya\nVikram\nNeha");
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);

  const generate = () => {
    const people = namesText.split("\n").map((s) => s.trim()).filter(Boolean);
    const k = Math.max(1, Math.min(people.length || 1, teamCount));
    const shuffled = cryptoShuffle(people);
    const buckets: string[][] = Array.from({ length: k }, () => []);
    shuffled.forEach((person, i) => buckets[i % k].push(person));
    setTeams(buckets);
  };

  const summary = teams.map((t, i) => `Team ${i + 1}: ${t.join(", ")}`).join("\n");

  return (
    <ToolGrid>
      <ToolPanel title="Participants" subtitle="Cryptographically fair Fisher-Yates team shuffle">
        <div className="space-y-3 text-xs">
          <Textarea value={namesText} onChange={(e) => setNamesText(e.target.value)} className="min-h-[180px]" placeholder="One name per line..." />
          <div className="flex items-center gap-3">
            <label className="font-medium text-zinc-600 dark:text-zinc-400">Number of Teams</label>
            <Input type="number" min={1} max={20} value={teamCount} onChange={(e) => setTeamCount(Number(e.target.value) || 2)} className="w-24 font-mono" />
          </div>
          <Button onClick={generate} className="w-full"><Shuffle className="h-4 w-4" /><span>Shuffle Into Teams</span></Button>
        </div>
      </ToolPanel>

      <ToolPanel title="Generated Teams" actions={teams.length > 0 && <CopyButton text={summary} />}>
        {teams.length === 0 ? (
          <p className="py-12 text-center text-xs text-zinc-500">Click Shuffle Into Teams to split participants fairly.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {teams.map((t, i) => (
              <div key={i} className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800">
                <p className="mb-1.5 font-semibold text-teal-700 dark:text-teal-400">Team {i + 1} ({t.length})</p>
                <ul className="space-y-1">{t.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, RotateCw, BookMarked } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { cn } from "@/lib/utils";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  rating?: "again" | "good" | "easy";
}

const STORAGE_KEY = "officetools:flashcards";

const SAMPLE_CARDS: Flashcard[] = [
  { id: "1", front: "What is the time complexity of Binary Search?", back: "O(log n) on a sorted array." },
  { id: "2", front: "What does HTTP 429 mean?", back: "Too Many Requests — rate limit exceeded." },
  { id: "3", front: "State Ohm's Law.", back: "V = I × R (Voltage equals Current times Resistance)." },
];

export default function FlashcardsStudyTool() {
  const [cards, setCards] = useState<Flashcard[]>(SAMPLE_CARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frontInput, setFrontInput] = useState("");
  const [backInput, setBackInput] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setCards(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: Flashcard[]) => {
    setCards(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const current = cards[index % Math.max(1, cards.length)];

  const rateCard = useCallback(
    (rating: "again" | "good" | "easy") => {
      if (!current) return;
      const next = cards.map((c) => (c.id === current.id ? { ...c, rating } : c));
      persist(next);
      setFlipped(false);
      setIndex((i) => (i + 1) % next.length);
    },
    [cards, current]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1") rateCard("again");
      else if (e.key === "2") rateCard("good");
      else if (e.key === "3") rateCard("easy");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rateCard]);

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontInput.trim() || !backInput.trim()) return;
    persist([
      ...cards,
      { id: crypto.randomUUID(), front: frontInput.trim(), back: backInput.trim() },
    ]);
    setFrontInput("");
    setBackInput("");
  };

  const removeCard = (id: string) => {
    const next = cards.filter((c) => c.id !== id);
    persist(next);
    setIndex(0);
    setFlipped(false);
  };

  const counts = {
    again: cards.filter((c) => c.rating === "again").length,
    good: cards.filter((c) => c.rating === "good").length,
    easy: cards.filter((c) => c.rating === "easy").length,
  };

  return (
    <ToolGrid>
      <ToolPanel title="Study Mode" icon={<BookMarked className="h-4 w-4" />}>
        <div className="space-y-4">
          {current ? (
            <>
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>
                  Card {(index % cards.length) + 1} of {cards.length}
                </span>
                <span>Space = Flip · 1/2/3 = Rate</span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className={cn(
                  "flex min-h-[210px] w-full flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-xs transition-all",
                  flipped
                    ? "border-teal-300 bg-teal-50/70 dark:border-teal-700 dark:bg-teal-950/40"
                    : "border-zinc-200 bg-white hover:border-teal-300 dark:border-zinc-800 dark:bg-zinc-900"
                )}
              >
                <span className="mb-3 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:bg-zinc-800">
                  {flipped ? "Answer" : "Question"}
                </span>
                <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
                  {flipped ? current.back : current.front}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs text-zinc-400">
                  <RotateCw className="h-3 w-3" /> Click to flip
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => rateCard("again")}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  1 · Again ({counts.again})
                </button>
                <button
                  type="button"
                  onClick={() => rateCard("good")}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  2 · Good ({counts.good})
                </button>
                <button
                  type="button"
                  onClick={() => rateCard("easy")}
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  3 · Easy ({counts.easy})
                </button>
              </div>
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500">
              Add your first flashcard on the right to start studying.
            </p>
          )}
        </div>
      </ToolPanel>

      <ToolPanel title="Manage Deck (saved locally)" icon={<Plus className="h-4 w-4" />}>
        <div className="space-y-4">
          <form onSubmit={addCard} className="space-y-2.5">
            <input
              type="text"
              value={frontInput}
              onChange={(e) => setFrontInput(e.target.value)}
              placeholder="Front (Question / Term)"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <textarea
              value={backInput}
              onChange={(e) => setBackInput(e.target.value)}
              placeholder="Back (Answer / Definition)"
              rows={2}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600"
            >
              <Plus className="h-4 w-4" /> Add Card
            </button>
          </form>

          <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
            {cards.map((c, idx) => (
              <div
                key={c.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-zinc-200 p-2.5 text-xs dark:border-zinc-800"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIndex(idx);
                    setFlipped(false);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{c.front}</p>
                  <p className="truncate text-zinc-500">{c.back}</p>
                </button>
                <button
                  type="button"
                  onClick={() => removeCard(c.id)}
                  className="shrink-0 rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete card"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </ToolPanel>
    </ToolGrid>
  );
}

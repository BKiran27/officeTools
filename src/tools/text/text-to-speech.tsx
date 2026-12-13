"use client";

import React, { useEffect, useState } from "react";
import { Play, Square, Volume2 } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ResetButton } from "@/components/ui/action-buttons";

export default function TextToSpeechTool() {
  const [text, setText] = useState(
    "Welcome to officeTools. Everything you type here is spoken directly by your browser's speech engine with zero server uploads."
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoice) {
        const defaultVoice = list.find((v) => v.default) || list[0];
        setSelectedVoice(defaultVoice.name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedVoice]);

  const speak = () => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utter.voice = voice;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <ToolGrid>
      <ToolPanel
        title="Text to Read Aloud"
        actions={<ResetButton onReset={() => { stop(); setText(""); }} disabled={!text} />}
      >
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste text to listen to aloud..."
          className="min-h-[280px] text-base leading-relaxed"
          aria-label="Text to speak"
        />
      </ToolPanel>

      <ToolPanel title="Voice & Playback Controls" subtitle="Uses browser SpeechSynthesis API">
        {!supported ? (
          <p className="text-sm text-rose-600">
            Web SpeechSynthesis is not supported in this browser.
          </p>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="tts-voice" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Voice ({voices.length} available)
              </label>
              <Select
                id="tts-voice"
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
              >
                {voices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <label htmlFor="tts-rate">Speed</label>
                <span className="font-mono">{rate.toFixed(1)}×</span>
              </div>
              <input
                id="tts-rate"
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <label htmlFor="tts-pitch">Pitch</label>
                <span className="font-mono">{pitch.toFixed(1)}</span>
              </div>
              <input
                id="tts-pitch"
                type="range"
                min={0.5}
                max={1.8}
                step={0.1}
                value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-400"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button onClick={speak} disabled={!text.trim()}>
                {speaking ? <Volume2 className="h-4 w-4 animate-pulse" /> : <Play className="h-4 w-4" />}
                <span>{speaking ? "Speaking..." : "Play Speech"}</span>
              </Button>
              <Button variant="outline" onClick={stop} disabled={!speaking}>
                <Square className="h-4 w-4" />
                <span>Stop</span>
              </Button>
            </div>
          </div>
        )}
      </ToolPanel>
    </ToolGrid>
  );
}

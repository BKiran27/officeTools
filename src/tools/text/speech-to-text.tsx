"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { ToolGrid, ToolPanel } from "@/components/tool-layout";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { CopyButton, DownloadButton, ResetButton } from "@/components/ui/action-buttons";
import { downloadText } from "@/lib/utils";

interface SpeechRec {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function SpeechToTextTool() {
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [lang, setLang] = useState("en-US");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRec | null>(null);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      setSupported(false);
    }
    return () => {
      recRef.current?.stop();
    };
  }, []);

  const startDictation = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }

    setError(null);
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (e) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalChunk += res[0].transcript + " ";
        else interimChunk += res[0].transcript;
      }
      if (finalChunk) setTranscript((prev) => prev + finalChunk);
      setInterim(interimChunk);
    };
    rec.onerror = (e) => {
      setError(`Speech recognition error: ${e.error}`);
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      setInterim("");
    };

    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const stopDictation = () => {
    recRef.current?.stop();
    setListening(false);
  };

  const fullText = (transcript + interim).trim();

  return (
    <ToolGrid>
      <ToolPanel title="Microphone Dictation Controls" subtitle="Uses browser Web Speech Recognition">
        {!supported ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            Web Speech Recognition is not supported in this browser. Try Chrome, Edge, or Safari with microphone permission enabled.
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="stt-lang" className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Spoken Language
              </label>
              <Select id="stt-lang" value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening}>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="en-IN">English (India)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
                <option value="de-DE">German</option>
                <option value="hi-IN">Hindi</option>
              </Select>
            </div>

            <div className="flex items-center gap-3">
              {!listening ? (
                <Button onClick={startDictation}>
                  <Mic className="h-4 w-4" />
                  <span>Start Dictation</span>
                </Button>
              ) : (
                <Button variant="danger" onClick={stopDictation}>
                  <Square className="h-4 w-4" />
                  <span>Stop Listening</span>
                </Button>
              )}
              {listening && (
                <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  Listening... speak clearly into your microphone
                </span>
              )}
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}
          </div>
        )}
      </ToolPanel>

      <ToolPanel
        title="Live Transcript"
        subtitle={`${fullText ? fullText.split(/\s+/).length : 0} words`}
        actions={
          <div className="flex gap-2">
            <CopyButton text={fullText} />
            <DownloadButton label=".txt" disabled={!fullText} onDownload={() => downloadText(fullText, "transcript.txt")} />
            <ResetButton onReset={() => { setTranscript(""); setInterim(""); }} disabled={!fullText} />
          </div>
        }
      >
        <Textarea
          value={transcript + interim}
          onChange={(e) => {
            setTranscript(e.target.value);
            setInterim("");
          }}
          placeholder="Click Start Dictation and speak—your live transcript will appear here..."
          className="min-h-[300px] text-base leading-relaxed"
        />
      </ToolPanel>
    </ToolGrid>
  );
}

"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCamera } from "@/hooks/useCamera";
import { useHandDetection } from "@/hooks/useHandDetection";
import { smoothRecognition, resetRecognitionBuffer, type RecognitionMode } from "@/lib/aslGestures";

interface CameraPanelProps {
  onTextUpdate: (text: string) => void;
  isActive: boolean;
}

// Hold time before a sign is committed, per mode.
const HOLD_MS: Record<RecognitionMode, number> = {
  letters: 750,
  numbers: 750,
  words: 1100,
};
// No-hand gap that inserts a space (word boundary) while fingerspelling.
const SPACE_GAP_MS = 1600;

const MODE_TABS: { id: RecognitionMode; label: string; sub: string }[] = [
  { id: "letters", label: "ABC", sub: "Letters" },
  { id: "numbers", label: "123", sub: "Numbers" },
  { id: "words", label: "Words", sub: "Phrases" },
];

// A small curated set of shortcuts shown in the UI (all word-signs still work).
const WORD_SHORTCUTS = ["HELLO", "YES", "NO", "THANK YOU", "I LOVE YOU"];

export default function CameraPanel({ onTextUpdate, isActive }: CameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { startCamera, stopCamera, isActive: isCameraActive, error: cameraError } = useCamera(videoRef);
  const { isLoading, isReady, error: detectionError, hands, fps } = useHandDetection(
    videoRef,
    canvasRef,
    isCameraActive
  );

  const [mode, setMode] = useState<RecognitionMode>("letters");
  const [text, setText] = useState("");
  const [current, setCurrent] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);

  const textRef = useRef("");
  const modeRef = useRef<RecognitionMode>("letters");
  modeRef.current = mode;

  const committedRef = useRef<string | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const holdValueRef = useRef<string | null>(null);
  const spaceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setTranscript = useCallback(
    (next: string) => {
      textRef.current = next;
      setText(next);
      onTextUpdate(next);
    },
    [onTextUpdate]
  );

  const commit = useCallback(
    (value: string) => {
      if (modeRef.current === "words") {
        const prefix = textRef.current && !textRef.current.endsWith(" ") ? " " : "";
        setTranscript(textRef.current + prefix + value + " ");
      } else {
        // letters / numbers → fingerspell directly onto the current word
        setTranscript(textRef.current + value);
      }
    },
    [setTranscript]
  );

  const addSpace = useCallback(() => {
    if (textRef.current && !textRef.current.endsWith(" ")) {
      setTranscript(textRef.current + " ");
    }
  }, [setTranscript]);

  const backspace = useCallback(() => {
    setTranscript(textRef.current.replace(/\s+$/, "").slice(0, -1));
  }, [setTranscript]);

  const clearAll = useCallback(() => {
    setTranscript("");
    committedRef.current = null;
  }, [setTranscript]);

  // Switching mode resets the smoothing buffer & hold state.
  useEffect(() => {
    resetRecognitionBuffer();
    committedRef.current = null;
    holdStartRef.current = null;
    holdValueRef.current = null;
    setCurrent(null);
    setHoldProgress(0);
  }, [mode]);

  // Recognition loop driven by new hand frames.
  useEffect(() => {
    if (!isReady || hands.length === 0) {
      setCurrent(null);
      setConfidence(0);
      setHoldProgress(0);
      holdStartRef.current = null;
      holdValueRef.current = null;
      committedRef.current = null; // allow re-commit of the same sign after the hand leaves

      // Insert a space after a pause while fingerspelling.
      if (modeRef.current !== "words" && !spaceTimerRef.current && textRef.current && !textRef.current.endsWith(" ")) {
        spaceTimerRef.current = setTimeout(() => {
          addSpace();
          spaceTimerRef.current = null;
        }, SPACE_GAP_MS);
      }
      return;
    }

    if (spaceTimerRef.current) {
      clearTimeout(spaceTimerRef.current);
      spaceTimerRef.current = null;
    }

    const dominant = [...hands].sort((a, b) => b.score - a.score)[0];
    const result = smoothRecognition(dominant.landmarks, modeRef.current);

    if (!result) {
      setCurrent(null);
      setConfidence(0);
      setHoldProgress(0);
      holdStartRef.current = null;
      holdValueRef.current = null;
      return;
    }

    setCurrent(result.value);
    setConfidence(result.confidence);

    const now = performance.now();
    if (holdValueRef.current !== result.value) {
      holdValueRef.current = result.value;
      holdStartRef.current = now;
      setHoldProgress(0);
      return;
    }

    if (committedRef.current === result.value) {
      setHoldProgress(1);
      return; // already committed; wait for a different sign
    }

    const held = now - (holdStartRef.current ?? now);
    const need = HOLD_MS[modeRef.current];
    setHoldProgress(Math.min(held / need, 1));

    if (held >= need) {
      commit(result.value);
      committedRef.current = result.value;
      setHoldProgress(1);
    }
  }, [hands, isReady, commit, addSpace]);

  useEffect(() => {
    if (isActive) startCamera();
    else stopCamera();
  }, [isActive, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (spaceTimerRef.current) clearTimeout(spaceTimerRef.current);
    };
  }, []);

  const error = cameraError || detectionError;
  const confidencePct = Math.round(confidence * 100);
  const holdPct = Math.round(holdProgress * 100);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Mode selector */}
      <div className="flex shrink-0 items-center justify-between gap-3">
        <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
          {MODE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`relative flex flex-col items-center rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                mode === tab.id ? "bg-white text-teal-800 shadow-sm" : "text-stone-500 hover:text-stone-700"
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[10px] font-normal text-stone-400">{tab.sub}</span>
            </button>
          ))}
        </div>
        {isCameraActive && isReady && (
          <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-500">
            <span className="status-active" />
            {hands.length > 0 ? `${hands.length} hand${hands.length > 1 ? "s" : ""}` : "no hand"} · {fps} FPS
          </div>
        )}
      </div>

      {/* Camera viewport */}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-stone-200 bg-stone-900">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          playsInline
          muted
          style={{ transform: "scaleX(-1)" }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          width={640}
          height={480}
          style={{ transform: "scaleX(-1)" }}
        />

        {!isCameraActive && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/95 p-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-900/50 text-teal-300">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="max-w-xs text-sm text-stone-300">
              Start the camera, then sign{" "}
              <span className="font-medium text-teal-300">
                {mode === "words" ? "whole words" : mode === "numbers" ? "numbers 0–9" : "letters A–Z"}
              </span>
              . Hold each sign steady to lock it in.
            </p>
          </div>
        )}

        {isCameraActive && isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/85">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />
            <p className="mt-3 text-sm text-stone-400">Loading hand tracking…</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-900/95 p-6">
            <p className="text-center text-sm text-red-300">{error}</p>
          </div>
        )}

        {/* Live detection chip */}
        <AnimatePresence>
          {current && (
            <motion.div
              key={current}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="absolute bottom-5 right-5"
            >
              <div
                className={`rounded-2xl border bg-stone-900/80 px-5 py-3 backdrop-blur-md ${
                  holdProgress >= 1 ? "border-emerald-400/70" : "border-teal-400/40"
                }`}
              >
                <p className="text-[10px] uppercase tracking-widest text-stone-400">Detected</p>
                <p className="font-display text-3xl font-bold leading-tight text-white">{current}</p>
                <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-stone-700">
                  <div
                    className={`h-full rounded-full transition-all ${holdProgress >= 1 ? "bg-emerald-400" : "bg-teal-400"}`}
                    style={{ width: `${Math.max(holdPct, confidencePct * 0.3)}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Word shortcuts (only in Words mode, curated subset) */}
      {mode === "words" && (
        <div className="flex shrink-0 flex-wrap gap-1.5">
          {WORD_SHORTCUTS.map((w) => (
            <span key={w} className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-500">
              {w}
            </span>
          ))}
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-400">+ more</span>
        </div>
      )}

      {/* Transcript */}
      <div className="shrink-0 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-800">Live transcript</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addSpace}
              className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
            >
              Space
            </button>
            <button
              type="button"
              onClick={backspace}
              className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
            >
              ⌫ Delete
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
            >
              Clear
            </button>
          </div>
        </div>
        <p className="min-h-[40px] text-lg text-stone-800">
          {text || (
            <span className="text-stone-400">
              Signed {mode === "words" ? "words" : "characters"} will appear here…
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

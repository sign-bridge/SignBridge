"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCamera } from "@/hooks/useCamera";
import { useHandDetection } from "@/hooks/useHandDetection";
import { smoothWordRecognition } from "@/lib/aslGestures";

interface CameraPanelProps {
  onTextUpdate: (text: string) => void;
  isActive: boolean;
}

const WORD_HOLD_MS = 1200;
const WORD_GAP_MS = 1800;

export default function CameraPanel({ onTextUpdate, isActive }: CameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { startCamera, stopCamera, isActive: isCameraActive, error: cameraError } = useCamera(videoRef);
  const { isLoading, isReady, error: detectionError, hands, fps } = useHandDetection(
    videoRef,
    canvasRef,
    isCameraActive
  );

  const [recognizedText, setRecognizedText] = useState("");
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const lastWordRef = useRef<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedWordsRef = useRef<string>("");

  const addWord = useCallback(
    (word: string) => {
      const prefix = addedWordsRef.current.length > 0 ? " " : "";
      addedWordsRef.current += prefix + word;
      setRecognizedText(addedWordsRef.current);
      onTextUpdate(addedWordsRef.current);
    },
    [onTextUpdate]
  );

  const clearText = useCallback(() => {
    addedWordsRef.current = "";
    setRecognizedText("");
    onTextUpdate("");
  }, [onTextUpdate]);

  const deleteLastWord = useCallback(() => {
    const parts = addedWordsRef.current.trim().split(/\s+/);
    parts.pop();
    addedWordsRef.current = parts.join(" ");
    setRecognizedText(addedWordsRef.current);
    onTextUpdate(addedWordsRef.current);
  }, [onTextUpdate]);

  useEffect(() => {
    if (!isReady || hands.length === 0) {
      setCurrentWord(null);
      setConfidence(0);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      return;
    }

    const dominantHand = [...hands].sort((a, b) => b.score - a.score)[0];
    const result = smoothWordRecognition(dominantHand.landmarks);

    if (result) {
      setCurrentWord(result.word);
      setConfidence(result.confidence);

      if (result.word !== lastWordRef.current) {
        lastWordRef.current = result.word;
        setIsHolding(false);
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

        holdTimerRef.current = setTimeout(() => {
          addWord(result.word);
          setIsHolding(true);
          lastWordRef.current = null;

          if (gapTimerRef.current) clearTimeout(gapTimerRef.current);
          gapTimerRef.current = setTimeout(() => {
            lastWordRef.current = null;
          }, WORD_GAP_MS);
        }, WORD_HOLD_MS);
      }
    } else {
      setCurrentWord(null);
      setConfidence(0);
      lastWordRef.current = null;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    }
  }, [hands, isReady, addWord]);

  useEffect(() => {
    if (isActive) startCamera();
    else stopCamera();
  }, [isActive, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (gapTimerRef.current) clearTimeout(gapTimerRef.current);
    };
  }, []);

  const error = cameraError || detectionError;
  const confidencePct = Math.round(confidence * 100);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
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
            <p className="text-sm text-stone-300">
              Start the camera, then sign <span className="font-medium text-teal-300">whole words</span> (hold each sign
              ~1.2s).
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

        {isCameraActive && isReady && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-stone-900/70 px-3 py-1.5 backdrop-blur-sm">
            <div className="status-active" />
            <span className="text-xs font-medium text-teal-300">{fps} FPS</span>
          </div>
        )}

        <AnimatePresence>
          {currentWord && (
            <motion.div
              key={currentWord}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="absolute bottom-6 right-6"
            >
              <div
                className={`rounded-2xl border bg-stone-900/80 px-4 py-3 backdrop-blur-md ${
                  isHolding ? "border-emerald-400/60" : "border-teal-400/40"
                }`}
              >
                <p className="text-[10px] uppercase tracking-widest text-stone-400">Detected</p>
                <p className="font-display text-2xl font-bold text-white">{currentWord}</p>
                <div className="mt-2 h-1 w-24 overflow-hidden rounded-full bg-stone-700">
                  <div
                    className="h-full rounded-full bg-teal-400 transition-all"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="shrink-0 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-stone-500">Recognized words</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={deleteLastWord}
              className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
            >
              Undo word
            </button>
            <button
              type="button"
              onClick={clearText}
              className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
            >
              Clear
            </button>
          </div>
        </div>
        <p className="min-h-[3rem] text-lg leading-relaxed text-stone-800">
          {recognizedText || (
            <span className="text-stone-400">Sign a word like HELLO, YES, THANK YOU, or LOVE…</span>
          )}
        </p>
      </div>

      {isCameraActive && isReady && (
        <p className="text-center text-xs text-stone-500">
          Hold each sign steady for about 1.2 seconds. Pause briefly between words.
        </p>
      )}
    </div>
  );
}

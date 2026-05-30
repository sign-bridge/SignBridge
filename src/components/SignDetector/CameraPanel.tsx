"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCamera } from "@/hooks/useCamera";
import { useHandDetection } from "@/hooks/useHandDetection";
import { smoothGestureRecognition } from "@/lib/aslGestures";

interface CameraPanelProps {
  onTextUpdate: (text: string) => void;
  isActive: boolean;
}

const LETTER_HOLD_MS = 800;
const WORD_SPACE_MS = 1500;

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
  const [currentLetter, setCurrentLetter] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const lastLetterRef = useRef<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedLettersRef = useRef<string>("");

  const addLetter = useCallback((letter: string) => {
    addedLettersRef.current += letter;
    setRecognizedText(addedLettersRef.current);
    onTextUpdate(addedLettersRef.current);
  }, [onTextUpdate]);

  const addSpace = useCallback(() => {
    if (addedLettersRef.current && !addedLettersRef.current.endsWith(" ")) {
      addedLettersRef.current += " ";
      setRecognizedText(addedLettersRef.current);
      onTextUpdate(addedLettersRef.current);
    }
  }, [onTextUpdate]);

  const clearText = useCallback(() => {
    addedLettersRef.current = "";
    setRecognizedText("");
    onTextUpdate("");
  }, [onTextUpdate]);

  const deleteLast = useCallback(() => {
    addedLettersRef.current = addedLettersRef.current.slice(0, -1);
    setRecognizedText(addedLettersRef.current);
    onTextUpdate(addedLettersRef.current);
  }, [onTextUpdate]);

  // Process hand gestures into letters
  useEffect(() => {
    if (!isReady || hands.length === 0) {
      setCurrentLetter(null);
      setConfidence(0);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

      if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
      wordTimerRef.current = setTimeout(() => {
        addSpace();
      }, WORD_SPACE_MS);

      return;
    }

    if (wordTimerRef.current) clearTimeout(wordTimerRef.current);

    const dominantHand = hands[0];
    const result = smoothGestureRecognition(dominantHand.landmarks);

    if (result) {
      setCurrentLetter(result.letter);
      setConfidence(result.confidence);

      if (result.letter !== lastLetterRef.current) {
        lastLetterRef.current = result.letter;
        setIsHolding(false);
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

        holdTimerRef.current = setTimeout(() => {
          addLetter(result.letter);
          setIsHolding(true);
          lastLetterRef.current = null;
        }, LETTER_HOLD_MS);
      }
    } else {
      setCurrentLetter(null);
      setConfidence(0);
      lastLetterRef.current = null;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    }
  }, [hands, isReady, addLetter, addSpace]);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isActive, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (wordTimerRef.current) clearTimeout(wordTimerRef.current);
    };
  }, []);

  const error = cameraError || detectionError;
  const confidencePct = Math.round(confidence * 100);

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Camera viewport */}
      <div className="relative flex-1 rounded-2xl overflow-hidden bg-brand-darker border border-brand-border min-h-0">
        {/* Video feed */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
          style={{ transform: "scaleX(-1)" }}
        />

        {/* Canvas overlay for hand landmarks */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          width={640}
          height={480}
          style={{ transform: "scaleX(-1)" }}
        />

        {/* Corner decorations */}
        <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-violet-500 rounded-tl-lg" />
        <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-violet-500 rounded-tr-lg" />
        <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-cyan-500 rounded-bl-lg" />
        <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-cyan-500 rounded-br-lg" />

        {/* Not active overlay */}
        {!isCameraActive && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-darker/90 backdrop-blur-sm">
            <div className="text-5xl mb-4">📷</div>
            <p className="text-white/60 text-center text-sm px-6">
              Click <span className="text-cyan-400 font-semibold">Start Camera</span> to begin sign detection
            </p>
          </div>
        )}

        {/* Loading overlay */}
        {isCameraActive && isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-darker/80 backdrop-blur-sm">
            <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-white/60 text-sm">Loading hand detection model…</p>
          </div>
        )}

        {/* Error overlay */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-darker/95 p-6">
            <div className="text-4xl mb-4">⚠️</div>
            <p className="text-red-400 text-center text-sm">{error}</p>
          </div>
        )}

        {/* Status bar */}
        {isCameraActive && isReady && (
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg glass border border-emerald-500/30">
            <div className="status-active" />
            <span className="text-xs text-emerald-400 font-medium">{fps} FPS</span>
          </div>
        )}

        {/* Current letter indicator */}
        <AnimatePresence>
          {currentLetter && (
            <motion.div
              key={currentLetter}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="absolute bottom-6 right-6"
            >
              <div
                className={`w-20 h-20 rounded-2xl glass border flex flex-col items-center justify-center transition-all duration-200 ${
                  isHolding
                    ? "border-emerald-500/60 shadow-lg shadow-emerald-500/20"
                    : "border-violet-500/40"
                }`}
              >
                <span className="text-4xl font-black text-white">{currentLetter}</span>
                {/* Confidence ring */}
                <div className="w-12 mt-1 h-1 bg-brand-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hands detected count */}
        {isCameraActive && isReady && (
          <div className="absolute top-4 right-4 px-3 py-1.5 rounded-lg glass border border-white/10 text-xs text-white/50">
            {hands.length} hand{hands.length !== 1 ? "s" : ""} detected
          </div>
        )}
      </div>

      {/* Recognized text output */}
      <div className="rounded-2xl glass border border-brand-border p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-white/40 uppercase tracking-widest">Recognized Text</span>
          <div className="flex gap-2">
            <button
              onClick={deleteLast}
              className="px-3 py-1 rounded-lg text-xs glass border border-white/10 hover:border-white/20 text-white/60 hover:text-white transition-all"
            >
              ⌫ Delete
            </button>
            <button
              onClick={addSpace}
              className="px-3 py-1 rounded-lg text-xs glass border border-white/10 hover:border-white/20 text-white/60 hover:text-white transition-all"
            >
              Space
            </button>
            <button
              onClick={clearText}
              className="px-3 py-1 rounded-lg text-xs glass border border-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 transition-all"
            >
              Clear
            </button>
          </div>
        </div>
        <div className="min-h-[60px] recognized-text">
          {recognizedText || (
            <span className="text-white/20 italic text-base">
              Sign letters to see them appear here…
            </span>
          )}
          <span className="inline-block w-0.5 h-5 bg-violet-400 ml-0.5 animate-pulse" />
        </div>
      </div>

      {/* Tips */}
      {isCameraActive && isReady && (
        <div className="text-xs text-white/30 text-center">
          Hold each sign for <span className="text-violet-400">0.8s</span> to register · Pause hand to add a space
        </div>
      )}
    </div>
  );
}

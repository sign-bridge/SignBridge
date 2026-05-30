"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { textToSignSequence, getCurrentKeyframe, type SignAnimation, type KeyframeData } from "@/lib/signAnimations";

const SignAvatar = dynamic(() => import("@/components/Avatar3D/SignAvatar"), { ssr: false });

const NEUTRAL_KEYFRAME: KeyframeData = {
  time: 0,
  thumb: 0.3, index: 0.5, middle: 0.5, ring: 0.5, pinky: 0.5,
  wristRotationX: 0, wristRotationY: 0, wristRotationZ: 0,
  posX: 0, posY: 0, posZ: 0,
  spread: 0,
};

export default function TextToSignPanel() {
  const [inputText, setInputText] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentKeyframe, setCurrentKeyframe] = useState<KeyframeData>(NEUTRAL_KEYFRAME);
  const [currentSign, setCurrentSign] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [queue, setQueue] = useState<SignAnimation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speed, setSpeed] = useState(1.0);

  const animFrameRef = useRef<number | null>(null);
  const animStartRef = useRef<number>(0);
  const queueRef = useRef<SignAnimation[]>([]);
  const indexRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const speedRef = useRef<number>(1.0);

  speedRef.current = speed;

  const stopAnimation = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    isAnimatingRef.current = false;
    setIsAnimating(false);
    setCurrentSign("");
    setProgress(0);
    setCurrentIndex(0);
    setCurrentKeyframe(NEUTRAL_KEYFRAME);
  }, []);

  const runAnimation = useCallback(() => {
    const animate = (timestamp: number) => {
      if (!isAnimatingRef.current) return;

      const q = queueRef.current;
      const idx = indexRef.current;

      if (idx >= q.length) {
        stopAnimation();
        return;
      }

      const anim = q[idx];
      const elapsed = (timestamp - animStartRef.current) * speedRef.current;
      const duration = anim.duration;
      const t = Math.min(elapsed / duration, 1);

      const kf = getCurrentKeyframe(anim, t);
      setCurrentKeyframe(kf);
      setCurrentSign(anim.word === " " ? "" : anim.word);
      setProgress(((idx + t) / q.length) * 100);
      setCurrentIndex(idx);

      if (t >= 1) {
        indexRef.current = idx + 1;
        animStartRef.current = timestamp;
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animStartRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(animate);
  }, [stopAnimation]);

  const startAnimation = useCallback(() => {
    if (!inputText.trim()) return;

    const sequence = textToSignSequence(inputText.trim());
    if (sequence.length === 0) return;

    queueRef.current = sequence;
    indexRef.current = 0;
    isAnimatingRef.current = true;
    setQueue(sequence);
    setCurrentIndex(0);
    setIsAnimating(true);

    runAnimation();
  }, [inputText, runAnimation]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const charCount = inputText.length;
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  const quickPhrases = [
    "Hello", "Thank you", "Please help me", "Yes", "No",
    "Good morning", "I love you", "Nice to meet you",
  ];

  return (
    <div className="flex flex-col h-full gap-4">
      {/* 3D Avatar viewport */}
      <div className="relative flex-1 min-h-0 rounded-2xl overflow-hidden bg-gradient-to-b from-brand-darker to-brand-dark border border-brand-border">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-violet-900/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-cyan-900/20 rounded-full blur-3xl" />
        </div>

        <div className="absolute inset-0">
          <SignAvatar
            keyframe={currentKeyframe}
            isAnimating={isAnimating}
            currentSign={currentSign}
          />
        </div>

        {/* Progress bar */}
        {isAnimating && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-border">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Speed controls */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 rounded-xl glass border border-white/10">
          <span className="text-xs text-white/40">Speed</span>
          {[0.5, 1.0, 1.5, 2.0].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${
                speed === s
                  ? "bg-violet-500/40 text-violet-300 border border-violet-500/50"
                  : "text-white/40 hover:text-white/70"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Text input */}
      <div className="rounded-2xl glass border border-brand-border p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-white/40 uppercase tracking-widest">Type your message</span>
          <div className="flex items-center gap-3 text-xs text-white/30">
            <span>{wordCount} word{wordCount !== 1 ? "s" : ""}</span>
            <span>{charCount}/500</span>
          </div>
        </div>

        <textarea
          className="sign-textarea w-full rounded-xl p-3 text-base h-28 resize-none"
          placeholder="Type something to see it signed… e.g. Hello, I love you, Thank you"
          value={inputText}
          onChange={(e) => {
            if (e.target.value.length <= 500) {
              setInputText(e.target.value);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (!isAnimating) startAnimation();
            }
          }}
          disabled={isAnimating}
        />

        {/* Quick phrases */}
        <div className="flex flex-wrap gap-2 mt-3">
          {quickPhrases.map((phrase) => (
            <button
              key={phrase}
              onClick={() => setInputText(phrase)}
              disabled={isAnimating}
              className="px-3 py-1 rounded-lg text-xs glass border border-white/10 hover:border-violet-500/40 text-white/50 hover:text-violet-300 transition-all disabled:opacity-40"
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!isAnimating ? (
          <button
            onClick={startAnimation}
            disabled={!inputText.trim()}
            className="flex-1 py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: inputText.trim()
                ? "linear-gradient(135deg, #7C3AED, #06B6D4)"
                : undefined,
              backgroundColor: inputText.trim() ? undefined : "#1E1E3A",
            }}
          >
            ▶ Sign This Message
          </button>
        ) : (
          <>
            <button
              onClick={stopAnimation}
              className="flex-1 py-3 rounded-xl font-bold text-sm border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all"
            >
              ⏹ Stop
            </button>
            <button
              onClick={() => {
                stopAnimation();
                setTimeout(() => startAnimation(), 100);
              }}
              className="flex-1 py-3 rounded-xl font-bold text-sm border border-violet-500/30 text-violet-400 hover:bg-violet-500/10 transition-all"
            >
              ↺ Restart
            </button>
          </>
        )}
      </div>

      {/* Sign queue preview */}
      {queue.length > 0 && (
        <div className="rounded-xl glass border border-brand-border p-3">
          <div className="text-xs text-white/30 mb-2 uppercase tracking-widest">Sign Queue</div>
          <div className="flex flex-wrap gap-1.5 max-h-16 overflow-hidden">
            {queue.filter(q => q.word !== " ").map((anim, i) => (
              <span
                key={i}
                className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${
                  i === currentIndex && isAnimating
                    ? "bg-violet-500/40 text-violet-300 border border-violet-500/50"
                    : i < currentIndex
                    ? "text-white/20"
                    : "text-white/50 bg-white/5"
                }`}
              >
                {anim.word}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

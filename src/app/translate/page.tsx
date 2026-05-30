"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";

const TextToSignPanel = dynamic(() => import("@/components/Translation/TextToSignPanel"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-white/40 text-sm">Loading avatar…</p>
      </div>
    </div>
  ),
});

const CameraPanel = dynamic(() => import("@/components/SignDetector/CameraPanel"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-white/40 text-sm">Loading camera module…</p>
      </div>
    </div>
  ),
});

type Mode = "text-to-sign" | "sign-to-text";

export default function TranslatePage() {
  const [mode, setMode] = useState<Mode>("text-to-sign");
  const [cameraActive, setCameraActive] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");

  const handleTextUpdate = useCallback((text: string) => {
    setRecognizedText(text);
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 grid-overlay opacity-20" />
        <div className="absolute -top-32 left-1/4 w-[700px] h-[700px] bg-violet-900/10 rounded-full blur-[150px]" />
        <div className="absolute -bottom-32 right-1/4 w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[120px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 flex items-center justify-between px-6 py-4 glass border-b border-white/5 shrink-0">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-sm font-bold shadow-lg shadow-violet-500/30">
            S
          </div>
          <span className="font-bold tracking-tight group-hover:text-violet-300 transition-colors">
            SignBridge
          </span>
        </Link>

        {/* Mode toggle */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-brand-surface border border-brand-border shadow-inner">
          <ModeButton
            active={mode === "text-to-sign"}
            onClick={() => {
              setMode("text-to-sign");
              setCameraActive(false);
            }}
            icon="✍️"
            label="Type → Sign"
            activeColor="from-violet-600 to-indigo-600"
          />
          <ModeButton
            active={mode === "sign-to-text"}
            onClick={() => {
              setMode("sign-to-text");
              setCameraActive(true);
            }}
            icon="📷"
            label="Sign → Text"
            activeColor="from-cyan-600 to-teal-600"
          />
        </div>

        <div className="flex items-center gap-3">
          {mode === "sign-to-text" && (
            <button
              onClick={() => setCameraActive((p) => !p)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                cameraActive
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
              }`}
            >
              <div className={cameraActive ? "status-error" : "status-inactive"} />
              {cameraActive ? "Stop Camera" : "Start Camera"}
            </button>
          )}
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white/40 hover:text-white glass border border-white/10 hover:border-white/20 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Home
          </Link>
        </div>
      </header>

      {/* Main workspace */}
      <main className="relative z-10 flex-1 flex overflow-hidden">
        <AnimatePresence mode="wait">
          {mode === "text-to-sign" ? (
            <motion.div
              key="t2s"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full"
            >
              <div className="flex flex-col lg:flex-row h-full">
                {/* Info sidebar */}
                <aside className="lg:w-80 xl:w-96 shrink-0 flex flex-col gap-4 p-6 border-r border-brand-border overflow-y-auto">
                  <DirectionCard
                    icon="✍️"
                    from="Hearing"
                    to="Deaf"
                    description="Type any message below. The 3D avatar will perform the signs so the deaf person can read along in real time."
                    accentColor="violet"
                  />
                  <HowToCard
                    steps={[
                      "Type your message in the text field",
                      "Press Enter or click 'Sign This Message'",
                      "Watch the avatar animate each sign",
                      "Adjust playback speed as needed",
                    ]}
                    tip="Common words like HELLO, YES, NO have full-body animations. All other words are fingerspelled."
                    accentColor="violet"
                  />
                  <WordBadges
                    title="Full-word signs"
                    words={["HELLO", "HI", "YES", "NO", "PLEASE", "THANK", "YOU", "ME", "I", "LOVE", "SORRY", "HELP", "GOOD", "BAD"]}
                    extra="+A–Z fingerspelling"
                    color="violet"
                  />
                </aside>

                {/* Avatar panel */}
                <div className="flex-1 p-6 min-h-0 overflow-hidden">
                  <TextToSignPanel />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="s2t"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="w-full h-full"
            >
              <div className="flex flex-col lg:flex-row h-full">
                {/* Camera panel */}
                <div className="flex-1 p-6 min-h-0 overflow-hidden">
                  <CameraPanel onTextUpdate={handleTextUpdate} isActive={cameraActive} />
                </div>

                {/* Text output sidebar */}
                <aside className="lg:w-80 xl:w-96 shrink-0 flex flex-col gap-4 p-6 border-l border-brand-border overflow-y-auto">
                  <DirectionCard
                    icon="📷"
                    from="Deaf"
                    to="Hearing"
                    description="Sign in front of the camera. MediaPipe tracks your hand in real time and converts each gesture to text."
                    accentColor="cyan"
                  />

                  {/* Live output */}
                  <div className="rounded-2xl glass border border-brand-border p-5 flex-1 flex flex-col min-h-[200px]">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs text-white/40 uppercase tracking-widest">Live Translation</span>
                      {recognizedText && (
                        <span className="text-xs text-white/30">
                          {recognizedText.trim().split(/\s+/).filter(Boolean).length}w
                        </span>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto">
                      {recognizedText ? (
                        <p className="text-xl font-semibold leading-relaxed text-white/90">
                          {recognizedText}
                          <span className="inline-block w-0.5 h-6 bg-cyan-400 ml-1 animate-pulse align-middle" />
                        </p>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                          <div className="text-5xl opacity-20">🤟</div>
                          <p className="text-white/30 text-sm">
                            Start signing to see text appear here
                          </p>
                        </div>
                      )}
                    </div>
                    {recognizedText && (
                      <button
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(recognizedText);
                          }
                        }}
                        className="mt-4 py-2 rounded-xl text-sm glass border border-white/10 hover:border-cyan-500/30 text-white/40 hover:text-cyan-300 transition-all"
                      >
                        📋 Copy Text
                      </button>
                    )}
                  </div>

                  {/* ASL reference grid */}
                  <div className="rounded-2xl glass border border-brand-border p-4">
                    <div className="text-xs text-white/40 uppercase tracking-widest mb-3">ASL Reference</div>
                    <div className="grid grid-cols-9 gap-1">
                      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => (
                        <div
                          key={l}
                          className="aspect-square rounded flex items-center justify-center text-[10px] font-bold bg-white/5 hover:bg-cyan-500/20 hover:text-cyan-300 transition-all text-white/40 cursor-default"
                          title={`ASL: ${l}`}
                        >
                          {l}
                        </div>
                      ))}
                    </div>
                  </div>

                  <HowToCard
                    steps={[
                      "Enable camera with the button above",
                      "Hold each sign for 0.8 seconds to register",
                      "Pause your hand briefly to add a space",
                      "Use Delete / Clear buttons to edit",
                    ]}
                    tip="Recognition works best in good lighting with your hand clearly visible."
                    accentColor="cyan"
                  />
                </aside>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Status bar */}
      <footer className="relative z-20 flex items-center justify-between px-6 py-2 glass border-t border-white/5 shrink-0">
        <div className="flex items-center gap-2 text-xs text-white/25">
          <div className="status-active" />
          <span>100% local — no data leaves your browser</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/20">
          <span>MediaPipe</span><span>·</span>
          <span>Three.js</span><span>·</span>
          <span>ASL Fingerspelling</span>
        </div>
      </footer>
    </div>
  );
}

// ---- sub-components ----

function ModeButton({
  active, onClick, icon, label, activeColor,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  activeColor: string;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
    >
      {active && (
        <motion.div
          layoutId="mode-active"
          className={`absolute inset-0 rounded-xl bg-gradient-to-r ${activeColor}`}
          transition={{ type: "spring", stiffness: 400, damping: 35 }}
        />
      )}
      <span className="relative">{icon}</span>
      <span className={`relative ${active ? "text-white" : "text-white/40"}`}>{label}</span>
    </button>
  );
}

function DirectionCard({
  icon, from, to, description, accentColor,
}: {
  icon: string;
  from: string;
  to: string;
  description: string;
  accentColor: "violet" | "cyan";
}) {
  const accent = accentColor === "violet"
    ? { border: "border-violet-500/20", bg: "bg-violet-500/15", text: "text-violet-400", label: "text-violet-300" }
    : { border: "border-cyan-500/20", bg: "bg-cyan-500/15", text: "text-cyan-400", label: "text-cyan-300" };

  return (
    <div className={`rounded-2xl glass border ${accent.border} p-5`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl ${accent.bg} border ${accent.border} flex items-center justify-center text-xl`}>
          {icon}
        </div>
        <div>
          <div className={`text-xs ${accent.text} uppercase tracking-widest`}>Direction</div>
          <div className="font-bold text-sm">
            <span className={accent.label}>{from}</span>
            <span className="text-white/30 mx-1">→</span>
            <span className={accent.label}>{to}</span>
          </div>
        </div>
      </div>
      <p className="text-white/50 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function HowToCard({
  steps, tip, accentColor,
}: {
  steps: string[];
  tip: string;
  accentColor: "violet" | "cyan";
}) {
  const accent = accentColor === "violet"
    ? { border: "border-violet-500/30", bg: "bg-violet-500/20", text: "text-violet-300" }
    : { border: "border-cyan-500/30", bg: "bg-cyan-500/20", text: "text-cyan-300" };

  return (
    <div className="rounded-2xl glass border border-brand-border p-5">
      <div className="text-xs text-white/40 uppercase tracking-widest mb-4">How to use</div>
      <div className="space-y-3">
        {steps.map((step, i) => (
          <div key={i} className="flex items-start gap-3 text-sm text-white/60">
            <div className={`w-5 h-5 rounded-full ${accent.bg} border ${accent.border} flex items-center justify-center text-[10px] font-bold ${accent.text} shrink-0 mt-0.5`}>
              {i + 1}
            </div>
            <span>{step}</span>
          </div>
        ))}
      </div>
      {tip && (
        <div className="mt-4 pt-4 border-t border-brand-border flex items-start gap-2 text-xs text-white/40">
          <span className="text-amber-400 shrink-0">💡</span>
          <span>{tip}</span>
        </div>
      )}
    </div>
  );
}

function WordBadges({
  title, words, extra, color,
}: {
  title: string;
  words: string[];
  extra?: string;
  color: "violet" | "cyan";
}) {
  const accent = color === "violet"
    ? "bg-violet-500/10 border-violet-500/20 text-violet-300"
    : "bg-cyan-500/10 border-cyan-500/20 text-cyan-300";

  return (
    <div className="rounded-2xl glass border border-brand-border p-4">
      <div className="text-xs text-white/40 uppercase tracking-widest mb-3">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {words.map((w) => (
          <span key={w} className={`px-2 py-0.5 rounded text-xs border ${accent}`}>{w}</span>
        ))}
        {extra && <span className="px-2 py-0.5 rounded text-xs bg-white/5 text-white/30">{extra}</span>}
      </div>
    </div>
  );
}

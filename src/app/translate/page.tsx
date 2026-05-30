"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Camera, Keyboard, Copy, Check } from "lucide-react";
import Logo from "@/components/Logo";

const TextToSignPanel = dynamic(() => import("@/components/Translation/TextToSignPanel"), {
  ssr: false,
  loading: () => <PanelLoader label="Loading sign animation…" />,
});

const CameraPanel = dynamic(() => import("@/components/SignDetector/CameraPanel"), {
  ssr: false,
  loading: () => <PanelLoader label="Loading camera…" />,
});

type Mode = "text-to-sign" | "sign-to-text";

const VOCAB_WORDS = ["HELLO", "YES", "NO", "THANK YOU", "I LOVE YOU", "PLEASE", "HELP", "GOOD"];

export default function TranslatePage() {
  const [mode, setMode] = useState<Mode>("text-to-sign");
  const [cameraActive, setCameraActive] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [copied, setCopied] = useState(false);

  const handleTextUpdate = useCallback((text: string) => {
    setRecognizedText(text);
  }, []);

  const copyText = async () => {
    if (!recognizedText || !navigator.clipboard) return;
    await navigator.clipboard.writeText(recognizedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-brand-paper">
      <header className="shrink-0 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
          <Link href="/" className="flex items-center" aria-label="SignBridge home">
            <Logo size={34} />
          </Link>

          <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
            <ModeTab
              active={mode === "text-to-sign"}
              onClick={() => {
                setMode("text-to-sign");
                setCameraActive(false);
              }}
              icon={Keyboard}
              label="Type → Sign"
            />
            <ModeTab
              active={mode === "sign-to-text"}
              onClick={() => {
                setMode("sign-to-text");
                setCameraActive(true);
              }}
              icon={Camera}
              label="Sign → Text"
            />
          </div>

          <div className="flex items-center gap-2">
            {mode === "sign-to-text" && (
              <button
                type="button"
                onClick={() => setCameraActive((p) => !p)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  cameraActive
                    ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    : "border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {cameraActive ? "Stop camera" : "Start camera"}
              </button>
            )}
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6">
        <AnimatePresence mode="wait">
          {mode === "text-to-sign" ? (
            <motion.div
              key="t2s"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
            >
              <div className="panel min-h-[480px] p-5 md:p-6">
                <TextToSignPanel />
              </div>
              <aside className="space-y-4">
                <SidebarCard
                  title="For hearing partners"
                  body="Type what you want to say, then choose how it's signed — a smooth skeleton, a crisp vector outline, or a rotatable 3D view. All use the same pose pipeline as the open-source sign.mt project."
                />
                <VocabCard words={VOCAB_WORDS} note="Type anything in English — these are just common starters." />
              </aside>
            </motion.div>
          ) : (
            <motion.div
              key="s2t"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
            >
              <div className="panel min-h-[480px] p-5 md:p-6">
                <CameraPanel onTextUpdate={handleTextUpdate} isActive={cameraActive} />
              </div>
              <aside className="space-y-4">
                <SidebarCard
                  title="For deaf signers"
                  body="Pick a mode — fingerspell letters A–Z, sign numbers 0–9, or use whole-word shortcuts. Hold each sign steady until it locks in; pause briefly to add a space."
                />
                <div className="panel p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-800">Live transcript</h3>
                    {recognizedText && (
                      <button
                        type="button"
                        onClick={copyText}
                        className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                  <p className="min-h-[120px] text-lg leading-relaxed text-stone-800">
                    {recognizedText || (
                      <span className="text-stone-400">Words you sign will appear here…</span>
                    )}
                  </p>
                </div>
                <VocabCard words={VOCAB_WORDS} note="Word-mode shortcuts. Letters & numbers work in their own modes." />
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="shrink-0 border-t border-stone-200 bg-white px-6 py-3 text-center text-xs text-stone-500">
        Camera runs locally · Sign animation via sign.mt API · Not a certified interpreter
      </footer>
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-white text-teal-800 shadow-sm" : "text-stone-500 hover:text-stone-700"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}

function SidebarCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel p-5">
      <h3 className="font-display text-base font-semibold text-stone-800">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{body}</p>
    </div>
  );
}

function VocabCard({ words, note }: { words: string[]; note: string }) {
  return (
    <div className="panel p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">Supported words</h3>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {words.map((w) => (
          <span
            key={w}
            className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800"
          >
            {w}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-stone-500">{note}</p>
    </div>
  );
}

function PanelLoader({ label }: { label: string }) {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
        <p className="text-sm text-stone-500">{label}</p>
      </div>
    </div>
  );
}

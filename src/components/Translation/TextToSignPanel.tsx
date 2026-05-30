"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Bone, Spline, Box } from "lucide-react";
import { fetchSignedPoseBlob } from "@/lib/signMtApi";
import type { PoseRenderer } from "@/components/PoseViewer/PoseViewer";

const PoseViewer = dynamic(() => import("@/components/PoseViewer/PoseViewer"), {
  ssr: false,
});

const EXAMPLE_PHRASES = ["Hello, how are you?", "Thank you", "I need help please", "Nice to meet you"];

const VIEWERS: { id: PoseRenderer; label: string; icon: typeof Bone; hint: string }[] = [
  { id: "canvas", label: "Skeleton", icon: Bone, hint: "Smooth skeleton signer" },
  { id: "svg", label: "Vector", icon: Spline, hint: "Crisp vector outline" },
  { id: "interactive", label: "3D", icon: Box, hint: "Rotatable 3D view" },
];

export default function TextToSignPanel() {
  const [inputText, setInputText] = useState("");
  const [poseUrl, setPoseUrl] = useState<string | null>(null);
  const [renderer, setRenderer] = useState<PoseRenderer>("canvas");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTranslated, setLastTranslated] = useState("");
  const poseUrlRef = useRef<string | null>(null);

  const revokePoseUrl = useCallback(() => {
    if (poseUrlRef.current) {
      URL.revokeObjectURL(poseUrlRef.current);
      poseUrlRef.current = null;
    }
  }, []);

  useEffect(() => () => revokePoseUrl(), [revokePoseUrl]);

  const translate = useCallback(async () => {
    const text = inputText.trim();
    if (!text) return;

    setIsLoading(true);
    setError(null);
    revokePoseUrl();

    try {
      const blob = await fetchSignedPoseBlob(text);
      const url = URL.createObjectURL(blob);
      poseUrlRef.current = url;
      setPoseUrl(url);
      setLastTranslated(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed");
      setPoseUrl(null);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, revokePoseUrl]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      translate();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div className="shrink-0">
        <label htmlFor="message-input" className="mb-2 block text-sm font-medium text-stone-700">
          Your message
        </label>
        <textarea
          id="message-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type what you want to say in English…"
          rows={3}
          className="sign-textarea w-full rounded-xl px-4 py-3"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={translate}
            disabled={isLoading || !inputText.trim()}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Generating signs…" : "Translate to ASL"}
          </button>
          <span className="text-xs text-stone-400">Ctrl+Enter to submit</span>
        </div>
        {error && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLE_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => setInputText(phrase)}
              className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-600 transition hover:border-teal-300 hover:text-teal-800"
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="font-display text-sm font-semibold text-stone-800">Sign animation</h3>

          {/* Viewer / avatar selector */}
          <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
            {VIEWERS.map((v) => {
              const Icon = v.icon;
              const active = renderer === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setRenderer(v.id)}
                  title={v.hint}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active ? "bg-white text-teal-800 shadow-sm" : "text-stone-500 hover:text-stone-700"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-stone-50">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
            <p className="mt-4 text-sm text-stone-500">Building sign sequence…</p>
          </div>
        ) : (
          <motion.div key={poseUrl || "empty"} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} className="h-full">
            <PoseViewer poseUrl={poseUrl} renderer={renderer} className="h-full min-h-[320px]" />
          </motion.div>
        )}

        {lastTranslated && !isLoading && (
          <p className="mt-2 text-right text-xs text-stone-400">Powered by the sign.mt pose engine</p>
        )}
      </div>
    </div>
  );
}

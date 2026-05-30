"use client";

import { useEffect, useRef, useState } from "react";

// The pose-viewer web component (github.com/sign/translate) ships three skeleton
// renderers. We expose all three as selectable "viewers".
export type PoseRenderer = "canvas" | "svg" | "interactive";

let poseViewerDefined = false;

async function definePoseViewer() {
  if (poseViewerDefined || typeof window === "undefined") return;
  const { defineCustomElements } = await import("pose-viewer/loader");
  defineCustomElements();
  poseViewerDefined = true;
}

interface PoseViewerProps {
  poseUrl: string | null;
  renderer: PoseRenderer;
  className?: string;
}

/**
 * Renders a sign-language `.pose` sequence with sign.mt's <pose-viewer> web
 * component. The same pose file feeds every renderer, so switching viewers is
 * instant and never re-fetches — smooth, with no hangs.
 */
export default function PoseViewer({ poseUrl, renderer, className = "" }: PoseViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [defined, setDefined] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    definePoseViewer()
      .then(() => setDefined(true))
      .catch(() => setLoadError("Could not load the sign animation viewer."));
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!defined || !mount || !poseUrl) return;

    setRendering(true);
    mount.innerHTML = "";

    const el = document.createElement("pose-viewer");
    el.setAttribute("src", poseUrl);
    el.setAttribute("renderer", renderer);
    el.setAttribute("autoplay", "true");
    el.setAttribute("loop", "true");
    el.setAttribute("aspect-ratio", "1");
    el.setAttribute("background", "transparent");
    el.style.display = "block";
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.minHeight = "min(58vh, 460px)";

    const onRendered = () => setRendering(false);
    el.addEventListener("firstRender$", onRendered as EventListener);
    el.addEventListener("render$", onRendered as EventListener);

    mount.appendChild(el);

    // Fallback in case the event name differs across versions.
    const fallback = window.setTimeout(() => setRendering(false), 2500);

    return () => {
      window.clearTimeout(fallback);
      el.removeEventListener("firstRender$", onRendered as EventListener);
      el.removeEventListener("render$", onRendered as EventListener);
      mount.innerHTML = "";
    };
  }, [defined, poseUrl, renderer]);

  if (loadError) {
    return (
      <div className={`flex items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-8 ${className}`}>
        <p className="text-sm text-amber-900">{loadError}</p>
      </div>
    );
  }

  if (!poseUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/80 p-10 text-center ${className}`}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-700">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M7 8h10M7 12h6m-6 4h10M5 6a2 2 0 012-2h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6z"
            />
          </svg>
        </div>
        <p className="font-display text-lg font-semibold text-stone-800">Sign preview</p>
        <p className="mt-2 max-w-xs text-sm text-stone-500">
          Type a message and press Translate to watch it signed.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-100 to-stone-50 ${className}`}
    >
      {(!defined || rendering) && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-stone-100/80">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
        </div>
      )}
      <div ref={mountRef} className="h-full min-h-[320px] w-full" />
    </div>
  );
}

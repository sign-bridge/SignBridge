"use client";

import { useEffect, useRef, useState } from "react";

let poseViewerDefined = false;

async function definePoseViewer() {
  if (poseViewerDefined || typeof window === "undefined") return;
  const { defineCustomElements } = await import("pose-viewer/loader");
  defineCustomElements();
  poseViewerDefined = true;
}

interface PoseSkeletonViewerProps {
  poseUrl: string | null;
  className?: string;
}

export default function PoseSkeletonViewer({ poseUrl, className = "" }: PoseSkeletonViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    definePoseViewer()
      .then(() => setReady(true))
      .catch(() => setError("Could not load the sign animation viewer."));
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!ready || !mount || !poseUrl) return;

    mount.innerHTML = "";
    const el = document.createElement("pose-viewer");
    el.setAttribute("src", poseUrl);
    el.setAttribute("autoplay", "true");
    el.setAttribute("loop", "false");
    el.setAttribute("aspect-ratio", "1");
    el.setAttribute("width", "100%");
    el.setAttribute("background", "#f5f5f4");
    el.style.display = "block";
    el.style.minHeight = "min(70vh, 520px)";
    mount.appendChild(el);

    return () => {
      mount.innerHTML = "";
    };
  }, [ready, poseUrl]);

  if (error) {
    return (
      <div className={`flex items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-8 ${className}`}>
        <p className="text-sm text-amber-900">{error}</p>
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
          Type a message and press Translate to see a skeleton signer perform ASL.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-100 to-stone-50 ${className}`}
    >
      {!ready && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-stone-100/90">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
        </div>
      )}
      <div ref={mountRef} className="min-h-[320px] w-full" />
    </div>
  );
}

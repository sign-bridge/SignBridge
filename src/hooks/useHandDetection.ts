"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { HandLandmarks } from "@/lib/aslGestures";
import { mirrorLandmarks, mirroredHandLabel } from "@/lib/landmarks";

export type Handedness = "Left" | "Right";

export interface DetectedHand {
  landmarks: HandLandmarks;
  handedness: Handedness;
  score: number;
}

export interface HandDetectionState {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  hands: DetectedHand[];
  fps: number;
}

declare global {
  interface Window {
    Hands: unknown;
  }
}

export function useHandDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  enabled: boolean = true
) {
  const [state, setState] = useState<HandDetectionState>({
    isLoading: true,
    isReady: false,
    error: null,
    hands: [],
    fps: 0,
  });

  const handsRef = useRef<unknown>(null);
  const cameraRef = useRef<unknown>(null);
  const fpsCounterRef = useRef({ frames: 0, lastTime: Date.now() });

  const drawLandmarks = useCallback(
    (ctx: CanvasRenderingContext2D, hands: DetectedHand[], width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const hand of hands) {
        const landmarks = hand.landmarks;
        const connections = [
          [0, 1], [1, 2], [2, 3], [3, 4],
          [0, 5], [5, 6], [6, 7], [7, 8],
          [5, 9], [9, 10], [10, 11], [11, 12],
          [9, 13], [13, 14], [14, 15], [15, 16],
          [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
        ];

        ctx.strokeStyle = "rgba(13, 148, 136, 0.75)";
        ctx.lineWidth = 2;

        for (const [a, b] of connections) {
          const la = landmarks[a];
          const lb = landmarks[b];
          ctx.beginPath();
          ctx.moveTo(la.x * width, la.y * height);
          ctx.lineTo(lb.x * width, lb.y * height);
          ctx.stroke();
        }

        const fingerTips = [4, 8, 12, 16, 20];
        for (let i = 0; i < landmarks.length; i++) {
          const lm = landmarks[i];
          const x = lm.x * width;
          const y = lm.y * height;
          const isTip = fingerTips.includes(i);

          ctx.beginPath();
          ctx.arc(x, y, isTip ? 6 : 4, 0, Math.PI * 2);
          ctx.fillStyle = isTip ? "rgba(45, 212, 191, 0.95)" : "rgba(168, 162, 158, 0.9)";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, isTip ? 3 : 2, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.fill();
        }

        const wrist = landmarks[0];
        const label = mirroredHandLabel(hand.handedness);
        ctx.fillStyle = label === "Right" ? "rgba(45, 212, 191, 0.95)" : "rgba(251, 191, 36, 0.95)";
        ctx.font = "600 13px DM Sans, system-ui, sans-serif";
        ctx.fillText(label, wrist.x * width - 24, wrist.y * height + 22);
      }
    },
    []
  );

  useEffect(() => {
    if (!enabled) return;

    let destroyed = false;

    async function loadMediaPipe() {
      try {
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js");

        if (destroyed) return;

        const { Hands, Camera } = window as unknown as {
          Hands: new (config: unknown) => {
            setOptions: (opts: unknown) => void;
            onResults: (cb: (results: HandResults) => void) => void;
            send: (input: { image: HTMLVideoElement }) => Promise<void>;
            close: () => void;
          };
          Camera: new (
            video: HTMLVideoElement,
            config: { onFrame: () => Promise<void>; width: number; height: number }
          ) => { start: () => void; stop: () => void };
        };

        interface HandResult {
          index: number;
          label: string;
          score: number;
        }

        interface HandResults {
          multiHandLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
          multiHandedness?: Array<HandResult>;
        }

        const hands = new Hands({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
          selfieMode: false,
        });

        hands.onResults((results: HandResults) => {
          if (destroyed) return;

          const detectedHands: DetectedHand[] = [];

          if (results.multiHandLandmarks && results.multiHandedness) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
              const rawLabel = results.multiHandedness[i].label as Handedness;
              detectedHands.push({
                landmarks: mirrorLandmarks(results.multiHandLandmarks[i]),
                handedness: rawLabel,
                score: results.multiHandedness[i].score,
              });
            }
          }

          if (canvasRef.current && videoRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              drawLandmarks(ctx, detectedHands, canvas.width, canvas.height);
            }
          }

          const now = Date.now();
          fpsCounterRef.current.frames++;
          if (now - fpsCounterRef.current.lastTime >= 1000) {
            const fps = fpsCounterRef.current.frames;
            fpsCounterRef.current = { frames: 0, lastTime: now };
            setState((s) => ({ ...s, hands: detectedHands, fps }));
          } else {
            setState((s) => ({ ...s, hands: detectedHands }));
          }
        });

        handsRef.current = hands;

        if (videoRef.current) {
          const camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (handsRef.current && videoRef.current) {
                await (
                  handsRef.current as { send: (input: { image: HTMLVideoElement }) => Promise<void> }
                ).send({ image: videoRef.current });
              }
            },
            width: 640,
            height: 480,
          });

          camera.start();
          cameraRef.current = camera;
        }

        setState((s) => ({ ...s, isLoading: false, isReady: true }));
      } catch (err) {
        if (!destroyed) {
          setState((s) => ({
            ...s,
            isLoading: false,
            error: err instanceof Error ? err.message : "Failed to load hand detection",
          }));
        }
      }
    }

    loadMediaPipe();

    return () => {
      destroyed = true;
      if (cameraRef.current) {
        (cameraRef.current as { stop: () => void }).stop();
      }
      if (handsRef.current) {
        (handsRef.current as { close: () => void }).close();
      }
    };
  }, [enabled, videoRef, canvasRef, drawLandmarks]);

  return state;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
}

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { HandLandmarks } from "@/lib/aslGestures";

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
  const animFrameRef = useRef<number | null>(null);
  const fpsCounterRef = useRef({ frames: 0, lastTime: Date.now() });
  const latestHandsRef = useRef<DetectedHand[]>([]);

  const drawLandmarks = useCallback(
    (ctx: CanvasRenderingContext2D, hands: DetectedHand[], width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const hand of hands) {
        const landmarks = hand.landmarks;

        // Draw connections
        const connections = [
          [0, 1], [1, 2], [2, 3], [3, 4],
          [0, 5], [5, 6], [6, 7], [7, 8],
          [5, 9], [9, 10], [10, 11], [11, 12],
          [9, 13], [13, 14], [14, 15], [15, 16],
          [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
        ];

        ctx.strokeStyle = "rgba(124, 58, 237, 0.7)";
        ctx.lineWidth = 2;

        for (const [a, b] of connections) {
          const la = landmarks[a];
          const lb = landmarks[b];
          ctx.beginPath();
          ctx.moveTo(la.x * width, la.y * height);
          ctx.lineTo(lb.x * width, lb.y * height);
          ctx.stroke();
        }

        // Draw landmarks
        const fingerTips = [4, 8, 12, 16, 20];
        for (let i = 0; i < landmarks.length; i++) {
          const lm = landmarks[i];
          const x = lm.x * width;
          const y = lm.y * height;
          const isTip = fingerTips.includes(i);

          ctx.beginPath();
          ctx.arc(x, y, isTip ? 6 : 4, 0, Math.PI * 2);
          ctx.fillStyle = isTip
            ? "rgba(6, 182, 212, 0.9)"
            : "rgba(139, 92, 246, 0.8)";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, isTip ? 3 : 2, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.fill();
        }

        // Draw handedness label
        const wrist = landmarks[0];
        ctx.fillStyle = hand.handedness === "Right" ? "rgba(6, 182, 212, 0.9)" : "rgba(124, 58, 237, 0.9)";
        ctx.font = "bold 14px Inter, sans-serif";
        ctx.fillText(hand.handedness, wrist.x * width - 20, wrist.y * height + 20);
      }
    },
    []
  );

  useEffect(() => {
    if (!enabled) return;

    let destroyed = false;

    async function loadMediaPipe() {
      try {
        // Dynamically load MediaPipe from CDN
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
          selfieMode: true,
        });

        hands.onResults((results: HandResults) => {
          if (destroyed) return;

          const detectedHands: DetectedHand[] = [];

          if (results.multiHandLandmarks && results.multiHandedness) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
              detectedHands.push({
                landmarks: results.multiHandLandmarks[i],
                handedness: results.multiHandedness[i].label as Handedness,
                score: results.multiHandedness[i].score,
              });
            }
          }

          latestHandsRef.current = detectedHands;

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
                await (handsRef.current as { send: (input: { image: HTMLVideoElement }) => Promise<void> }).send({ image: videoRef.current });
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
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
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

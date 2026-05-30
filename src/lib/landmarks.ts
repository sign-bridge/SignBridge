import type { HandLandmarks } from "@/lib/aslGestures";

/** Mirror landmarks to match a selfie (scaleX) camera view. */
export function mirrorLandmarks(landmarks: HandLandmarks): HandLandmarks {
  return landmarks.map((lm) => ({ ...lm, x: 1 - lm.x }));
}

/** User-facing handedness label when the video feed is mirrored. */
export function mirroredHandLabel(label: "Left" | "Right"): "Left" | "Right" {
  return label === "Left" ? "Right" : "Left";
}

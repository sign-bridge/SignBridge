// ASL recognition from MediaPipe hand landmarks.
// 21 landmarks per hand: 0 = wrist; 1-4 thumb; 5-8 index; 9-12 middle; 13-16 ring; 17-20 pinky.
//
// Recognition is split into three modes so each sign is only compared against the
// relevant alphabet. ASL letters, numbers and word-signs share many handshapes
// (e.g. "V" vs number "2", "O" vs number "0"), so scoping by mode keeps the
// per-sign accuracy high.

export type Landmark = { x: number; y: number; z: number };
export type HandLandmarks = Landmark[];

export type RecognitionMode = "letters" | "numbers" | "words";

export interface SignResult {
  /** The recognized token (a letter, a digit, or a word). */
  value: string;
  confidence: number;
  mode: RecognitionMode;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers (rotation-tolerant where possible)                 */
/* ------------------------------------------------------------------ */

function dist2D(a: Landmark, b: Landmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Interior angle (degrees) at point b formed by a-b-c. */
function angleAt(a: Landmark, b: Landmark, c: Landmark): number {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 === 0 || m2 === 0) return 180;
  let cos = dot / (m1 * m2);
  cos = Math.max(-1, Math.min(1, cos));
  return (Math.acos(cos) * 180) / Math.PI;
}

// Finger joint indices [mcp, pip, dip, tip]
const FINGER_JOINTS = {
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  pinky: [17, 18, 19, 20],
} as const;

type FingerName = keyof typeof FINGER_JOINTS;

/** A finger is extended when it is straight (large angle at the PIP joint). */
function isExtended(lm: HandLandmarks, finger: FingerName): boolean {
  const [mcp, pip, , tip] = FINGER_JOINTS[finger];
  return angleAt(lm[mcp], lm[pip], lm[tip]) > 160;
}

/** Thumb is extended when the IP joint is fairly straight. */
function thumbExtended(lm: HandLandmarks): boolean {
  return angleAt(lm[2], lm[3], lm[4]) > 150;
}

/** Hand scale used to normalize distance thresholds for any camera distance. */
function handScale(lm: HandLandmarks): number {
  // wrist -> middle-finger MCP is a stable reference length
  return Math.max(dist2D(lm[0], lm[9]), 1e-4);
}

interface Fingers {
  thumb: boolean;
  index: boolean;
  middle: boolean;
  ring: boolean;
  pinky: boolean;
}

function fingerStates(lm: HandLandmarks): Fingers {
  return {
    thumb: thumbExtended(lm),
    index: isExtended(lm, "index"),
    middle: isExtended(lm, "middle"),
    ring: isExtended(lm, "ring"),
    pinky: isExtended(lm, "pinky"),
  };
}

/** Normalized tip-to-tip distance between two fingertips. */
function tipGap(lm: HandLandmarks, tipA: number, tipB: number): number {
  return dist2D(lm[tipA], lm[tipB]) / handScale(lm);
}

/** True if a fingertip touches the thumb tip (used for F, O, and numbers 6-9). */
function touchesThumb(lm: HandLandmarks, tip: number, threshold = 0.45): boolean {
  return tipGap(lm, 4, tip) < threshold;
}

/* ------------------------------------------------------------------ */
/* Letters A-Z                                                         */
/* ------------------------------------------------------------------ */

export function recognizeLetter(lm: HandLandmarks): SignResult | null {
  if (!lm || lm.length < 21) return null;
  const f = fingerStates(lm);
  const s = handScale(lm);
  const wrist = lm[0];
  const thumbTip = lm[4];
  const indexTip = lm[8];
  const middleTip = lm[12];
  const indexMcp = lm[5];

  const none = !f.index && !f.middle && !f.ring && !f.pinky;
  const all = f.index && f.middle && f.ring && f.pinky;

  const mk = (value: string, confidence: number): SignResult => ({ value, confidence, mode: "letters" });

  // B: four fingers straight up & together, thumb folded across palm.
  if (all && !f.thumb) {
    const together = tipGap(lm, 8, 20) < 0.9;
    return mk("B", together ? 0.9 : 0.72);
  }

  // One finger up: D / X / L / G
  if (f.index && !f.middle && !f.ring && !f.pinky) {
    if (touchesThumb(lm, 12, 0.6) && !f.thumb) return mk("D", 0.82);
    const indexAngle = angleAt(lm[5], lm[6], lm[8]);
    if (indexAngle < 150 && indexAngle > 90) return mk("X", 0.72);
    if (f.thumb) {
      const a = angleAt(indexTip, wrist, thumbTip);
      if (a > 55) return mk("L", 0.9);
    }
    if (Math.abs(indexTip.y - indexMcp.y) / s < 0.5) return mk("G", 0.7);
    return mk("D", 0.6);
  }

  // Two fingers up: R / K / V / U
  if (f.index && f.middle && !f.ring && !f.pinky) {
    const crossed = lm[8].x > lm[12].x !== lm[5].x > lm[9].x;
    const gap = tipGap(lm, 8, 12);
    if (crossed && gap < 0.6) return mk("R", 0.82);
    if (f.thumb) return mk("K", 0.78);
    if (gap > 0.7) return mk("V", 0.9);
    return mk("U", 0.85);
  }

  // Three fingers up: W
  if (f.index && f.middle && f.ring && !f.pinky) {
    return mk("W", 0.9);
  }

  // Pinky family: Y / I
  if (!f.index && !f.middle && !f.ring && f.pinky) {
    if (f.thumb) return mk("Y", 0.9);
    return mk("I", 0.9);
  }

  // F: thumb + index touch (circle), middle/ring/pinky extended
  if (!f.index && f.middle && f.ring && f.pinky && touchesThumb(lm, 8)) {
    return mk("F", 0.85);
  }

  // Closed-hand family: A, E, M, N, O, S, T
  if (none) {
    const avgTipToThumb = (tipGap(lm, 4, 8) + tipGap(lm, 4, 12)) / 2;
    if (avgTipToThumb < 0.55 && tipGap(lm, 8, 12) < 0.7) return mk("O", 0.85);

    const thumbBetweenIdxMid =
      thumbTip.x > Math.min(lm[6].x, lm[10].x) && thumbTip.x < Math.max(lm[6].x, lm[10].x);
    if (thumbBetweenIdxMid && thumbTip.y < lm[6].y) return mk("T", 0.7);

    if (thumbTip.y > lm[14].y && tipGap(lm, 4, 17) < 1.0) return mk("M", 0.66);
    if (thumbTip.y > lm[10].y && tipGap(lm, 4, 13) < 1.0) return mk("N", 0.64);

    const thumbOverFront = thumbTip.y < lm[6].y && Math.abs(thumbTip.x - lm[10].x) / s < 0.7;
    if (thumbOverFront) return mk("S", 0.78);

    if (lm[8].y > lm[6].y && lm[12].y > lm[10].y && thumbTip.y > lm[8].y - 0.05 * s) {
      return mk("E", 0.7);
    }

    return mk("A", 0.78);
  }

  // C: curved open hand
  {
    const curl = (angleAt(lm[5], lm[6], lm[8]) + angleAt(lm[9], lm[10], lm[12])) / 2;
    const gapThumbIndex = tipGap(lm, 4, 8);
    if (curl > 110 && curl < 165 && gapThumbIndex > 0.5 && gapThumbIndex < 1.4) {
      return mk("C", 0.7);
    }
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Numbers 0-9                                                         */
/* ------------------------------------------------------------------ */

export function recognizeNumber(lm: HandLandmarks): SignResult | null {
  if (!lm || lm.length < 21) return null;
  const f = fingerStates(lm);
  const mk = (value: string, confidence: number): SignResult => ({ value, confidence, mode: "numbers" });

  const none = !f.index && !f.middle && !f.ring && !f.pinky;

  // 0: fingertips meet thumb in an O
  if (none) {
    const avg = (tipGap(lm, 4, 8) + tipGap(lm, 4, 12)) / 2;
    if (avg < 0.6) return mk("0", 0.82);
  }

  // 5: all five fingers extended
  if (f.index && f.middle && f.ring && f.pinky && f.thumb) return mk("5", 0.9);
  // 4: four fingers up, thumb folded
  if (f.index && f.middle && f.ring && f.pinky && !f.thumb) return mk("4", 0.88);
  // 3: thumb + index + middle
  if (f.thumb && f.index && f.middle && !f.ring && !f.pinky) return mk("3", 0.86);
  // 2: index + middle (no thumb)
  if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) return mk("2", 0.85);
  // 1: index only
  if (f.index && !f.middle && !f.ring && !f.pinky) return mk("1", 0.88);

  // 6: pinky to thumb, others up
  if (f.index && f.middle && f.ring && !f.pinky && touchesThumb(lm, 20)) return mk("6", 0.78);
  // 7: ring to thumb, others up
  if (f.index && f.middle && !f.ring && f.pinky && touchesThumb(lm, 16)) return mk("7", 0.76);
  // 8: middle to thumb, others up
  if (f.index && !f.middle && f.ring && f.pinky && touchesThumb(lm, 12)) return mk("8", 0.76);
  // 9: index to thumb, others up (same shape as letter F)
  if (!f.index && f.middle && f.ring && f.pinky && touchesThumb(lm, 8)) return mk("9", 0.8);

  return null;
}

/* ------------------------------------------------------------------ */
/* Word-signs (kept available; a curated shortcut set)                 */
/* ------------------------------------------------------------------ */

export interface WordSign {
  word: string;
  hint: string;
  match: (lm: HandLandmarks, f: Fingers) => boolean;
}

export const WORD_SIGNS: WordSign[] = [
  { word: "HELLO", hint: "Open hand by the forehead, wave out", match: (lm, f) => f.index && f.middle && f.ring && f.pinky && f.thumb && lm[12].y < lm[0].y },
  { word: "YES", hint: "Fist nodding", match: (_lm, f) => !f.index && !f.middle && !f.ring && !f.pinky && !f.thumb },
  { word: "NO", hint: "Index + middle tap the thumb", match: (_lm, f) => f.index && f.middle && !f.ring && !f.pinky },
  { word: "I LOVE YOU", hint: "Thumb + index + pinky out", match: (_lm, f) => f.thumb && f.index && !f.middle && !f.ring && f.pinky },
  { word: "THANK YOU", hint: "Flat hand from the chin forward", match: (lm, f) => f.index && f.middle && f.ring && f.pinky && !f.thumb && lm[12].y < lm[0].y },
  { word: "GOOD", hint: "Thumb up", match: (lm, f) => f.thumb && !f.index && !f.middle && !f.ring && !f.pinky && lm[4].y < lm[8].y },
  { word: "PLEASE", hint: "Flat hand circles on the chest", match: (_lm, f) => f.index && f.middle && f.ring && f.pinky && f.thumb },
  { word: "HELP", hint: "Thumb-up fist on the open palm", match: (lm, f) => f.thumb && !f.index && !f.middle && !f.ring && !f.pinky && lm[4].y < lm[3].y },
];

export function recognizeWord(lm: HandLandmarks): SignResult | null {
  if (!lm || lm.length < 21) return null;
  const f = fingerStates(lm);
  for (const sign of WORD_SIGNS) {
    if (sign.match(lm, f)) return { value: sign.word, confidence: 0.8, mode: "words" };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Unified entry + temporal smoothing                                  */
/* ------------------------------------------------------------------ */

export function recognizeSign(lm: HandLandmarks, mode: RecognitionMode): SignResult | null {
  switch (mode) {
    case "letters":
      return recognizeLetter(lm);
    case "numbers":
      return recognizeNumber(lm);
    case "words":
      return recognizeWord(lm);
  }
}

const BUFFER_SIZE = 8;
let buffer: (string | null)[] = [];
let bufferMode: RecognitionMode | null = null;

/** Majority-vote smoothing over recent frames to reject jitter. */
export function smoothRecognition(lm: HandLandmarks, mode: RecognitionMode): SignResult | null {
  if (bufferMode !== mode) {
    buffer = [];
    bufferMode = mode;
  }

  const result = recognizeSign(lm, mode);
  buffer.push(result?.value ?? null);
  if (buffer.length > BUFFER_SIZE) buffer.shift();

  const counts: Record<string, number> = {};
  let best: string | null = null;
  let bestCount = 0;
  for (const v of buffer) {
    if (!v) continue;
    counts[v] = (counts[v] || 0) + 1;
    if (counts[v] > bestCount) {
      bestCount = counts[v];
      best = v;
    }
  }

  const threshold = Math.ceil(BUFFER_SIZE * 0.6);
  if (best && bestCount >= threshold) {
    return { value: best, confidence: bestCount / BUFFER_SIZE, mode };
  }
  return null;
}

export function resetRecognitionBuffer() {
  buffer = [];
  bufferMode = null;
}

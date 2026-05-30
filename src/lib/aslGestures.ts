// ASL Gesture definitions using MediaPipe hand landmark indices
// 21 landmarks: 0=wrist, 1-4=thumb, 5-8=index, 9-12=middle, 13-16=ring, 17-20=pinky

export type Landmark = { x: number; y: number; z: number };
export type HandLandmarks = Landmark[];

export interface GestureResult {
  letter: string;
  confidence: number;
  isWord?: boolean;
  word?: string;
}

export interface WordGestureResult {
  word: string;
  confidence: number;
  description: string;
}

// Finger tip indices
const FINGER_TIPS = [4, 8, 12, 16, 20];
const FINGER_MCPS = [2, 5, 9, 13, 17];
const FINGER_PIPS = [3, 6, 10, 14, 18];
const FINGER_DIPS = [3, 7, 11, 15, 19];

function distance(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
}

function isFingerExtended(landmarks: HandLandmarks, tipIdx: number, pipIdx: number, mcpIdx: number): boolean {
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  const mcp = landmarks[mcpIdx];
  return tip.y < pip.y && pip.y < mcp.y;
}

function isFingerCurled(landmarks: HandLandmarks, tipIdx: number, mcpIdx: number): boolean {
  return landmarks[tipIdx].y > landmarks[mcpIdx].y;
}

function isThumbExtended(landmarks: HandLandmarks): boolean {
  const tip = landmarks[4];
  const ip = landmarks[3];
  const mcp = landmarks[2];
  return distance(tip, mcp) > distance(ip, mcp) * 1.2;
}

function getFingerStates(landmarks: HandLandmarks) {
  return {
    thumb: isThumbExtended(landmarks),
    index: isFingerExtended(landmarks, 8, 6, 5),
    middle: isFingerExtended(landmarks, 12, 10, 9),
    ring: isFingerExtended(landmarks, 16, 14, 13),
    pinky: isFingerExtended(landmarks, 20, 18, 17),
  };
}

function isFingersTogetherXY(landmarks: HandLandmarks, idx1: number, idx2: number, threshold = 0.04): boolean {
  const d = Math.abs(landmarks[idx1].x - landmarks[idx2].x);
  return d < threshold;
}

// Recognize ASL letter from hand landmarks
export function recognizeASLLetter(landmarks: HandLandmarks): GestureResult | null {
  if (!landmarks || landmarks.length < 21) return null;

  const f = getFingerStates(landmarks);
  const wrist = landmarks[0];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const indexMcp = landmarks[5];

  // A — fist with thumb on the side
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    return { letter: "A", confidence: 0.85 };
  }

  // B — all fingers up, thumb in
  if (f.index && f.middle && f.ring && f.pinky && !f.thumb) {
    const spread = Math.abs(landmarks[8].x - landmarks[20].x);
    if (spread < 0.12) return { letter: "B", confidence: 0.85 };
  }

  // C — curved hand
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const curveDist = distance(thumbTip, indexTip);
    if (curveDist > 0.05 && curveDist < 0.15) {
      return { letter: "C", confidence: 0.75 };
    }
  }

  // D — index up, others curl, thumb meets middle
  if (f.index && !f.middle && !f.ring && !f.pinky) {
    const thumbMiddleDist = distance(thumbTip, landmarks[12]);
    if (thumbMiddleDist < 0.06) return { letter: "D", confidence: 0.8 };
  }

  // E — all fingers curl, thumb under
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const allCurled = [8, 12, 16, 20].every(i => landmarks[i].y > landmarks[i - 2].y);
    if (allCurled) return { letter: "E", confidence: 0.75 };
  }

  // F — index curls to thumb, others up
  if (!f.index && f.middle && f.ring && f.pinky) {
    const indexThumbDist = distance(indexTip, thumbTip);
    if (indexThumbDist < 0.06) return { letter: "F", confidence: 0.8 };
  }

  // G — index points side, thumb points side
  if (f.index && !f.middle && !f.ring && !f.pinky) {
    const indexHorizontal = Math.abs(indexTip.y - indexMcp.y) < 0.05;
    if (indexHorizontal) return { letter: "G", confidence: 0.75 };
  }

  // H — index and middle out horizontal
  if (f.index && f.middle && !f.ring && !f.pinky) {
    const horizontal = Math.abs(indexTip.y - indexMcp.y) < 0.06;
    if (horizontal) return { letter: "H", confidence: 0.75 };
  }

  // I — pinky up only
  if (!f.index && !f.middle && !f.ring && f.pinky && !f.thumb) {
    return { letter: "I", confidence: 0.85 };
  }

  // J — similar to I with movement (static: treat as I variant)
  if (!f.index && !f.middle && !f.ring && f.pinky && f.thumb) {
    return { letter: "J", confidence: 0.7 };
  }

  // K — index and middle up, thumb between them
  if (f.index && f.middle && !f.ring && !f.pinky && f.thumb) {
    const thumbBetween = thumbTip.x > landmarks[8].x && thumbTip.x < landmarks[12].x;
    if (thumbBetween) return { letter: "K", confidence: 0.75 };
  }

  // L — index up, thumb out (L shape)
  if (f.index && !f.middle && !f.ring && !f.pinky && f.thumb) {
    const angle = Math.atan2(thumbTip.y - wrist.y, thumbTip.x - wrist.x);
    const indexAngle = Math.atan2(indexTip.y - wrist.y, indexTip.x - wrist.x);
    if (Math.abs(angle - indexAngle) > 1.0) return { letter: "L", confidence: 0.85 };
  }

  // M — three fingers over thumb
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const d = distance(thumbTip, landmarks[9]);
    if (d < 0.08) return { letter: "M", confidence: 0.7 };
  }

  // N — two fingers over thumb
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const d = distance(thumbTip, landmarks[9]);
    if (d > 0.03 && d < 0.12) return { letter: "N", confidence: 0.65 };
  }

  // O — all fingers curve to touch thumb
  if (!f.index && !f.middle && !f.ring && !f.pinky) {
    const oShape = distance(thumbTip, indexTip) < 0.04;
    if (oShape) return { letter: "O", confidence: 0.85 };
  }

  // P — index points down, thumb out
  if (f.index && !f.middle && !f.ring && !f.pinky && f.thumb) {
    if (indexTip.y > indexMcp.y + 0.05) return { letter: "P", confidence: 0.75 };
  }

  // Q — index points down
  if (f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    if (indexTip.y > indexMcp.y + 0.05) return { letter: "Q", confidence: 0.7 };
  }

  // R — index and middle crossed
  if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) {
    const crossed = Math.abs(indexTip.x - middleTip.x) < 0.03;
    if (crossed) return { letter: "R", confidence: 0.8 };
  }

  // S — fist with thumb over fingers
  if (!f.index && !f.middle && !f.ring && !f.pinky) {
    const thumbOver = thumbTip.x > landmarks[8].x - 0.02;
    if (thumbOver && !f.thumb) return { letter: "S", confidence: 0.8 };
  }

  // T — thumb between index and middle
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const thumbUnder = thumbTip.y < landmarks[6].y;
    if (thumbUnder) return { letter: "T", confidence: 0.75 };
  }

  // U — index and middle up together
  if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) {
    const together = Math.abs(indexTip.x - middleTip.x) < 0.04;
    if (together) return { letter: "U", confidence: 0.8 };
  }

  // V — index and middle up, spread (victory/peace)
  if (f.index && f.middle && !f.ring && !f.pinky && !f.thumb) {
    const spread = Math.abs(indexTip.x - middleTip.x) > 0.05;
    if (spread) return { letter: "V", confidence: 0.85 };
  }

  // W — index, middle, ring up spread
  if (f.index && f.middle && f.ring && !f.pinky && !f.thumb) {
    return { letter: "W", confidence: 0.85 };
  }

  // X — index hook (bent)
  if (!f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    const indexHook = landmarks[8].y > landmarks[7].y && landmarks[7].y < landmarks[6].y;
    if (indexHook) return { letter: "X", confidence: 0.7 };
  }

  // Y — pinky and thumb out
  if (!f.index && !f.middle && !f.ring && f.pinky && f.thumb) {
    return { letter: "Y", confidence: 0.85 };
  }

  // Z — index traces Z (static: index pointing, motion-based; use index extended)
  if (f.index && !f.middle && !f.ring && !f.pinky && !f.thumb) {
    return { letter: "Z", confidence: 0.6 };
  }

  return null;
}

// Common ASL word signs based on hand configuration
export interface WordSign {
  word: string;
  description: string;
  condition: (landmarks: HandLandmarks) => boolean;
}

export const WORD_SIGNS: WordSign[] = [
  {
    word: "HELLO",
    description: "Open hand, wave from forehead",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return f.index && f.middle && f.ring && f.pinky && f.thumb;
    },
  },
  {
    word: "YES",
    description: "Fist nod (closed fist)",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return !f.index && !f.middle && !f.ring && !f.pinky && !f.thumb;
    },
  },
  {
    word: "NO",
    description: "Index and middle tap together",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return f.index && f.middle && !f.ring && !f.pinky;
    },
  },
  {
    word: "THANK YOU",
    description: "Flat hand from chin forward",
    condition: (lm) => {
      const f = getFingerStates(lm);
      const wrist = lm[0];
      const middleTip = lm[12];
      return f.index && f.middle && f.ring && f.pinky && !f.thumb &&
        middleTip.y < wrist.y - 0.1;
    },
  },
  {
    word: "PLEASE",
    description: "Hand circles on chest",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return f.index && f.middle && f.ring && f.pinky && f.thumb;
    },
  },
  {
    word: "SORRY",
    description: "Fist circles on chest",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return !f.index && !f.middle && !f.ring && !f.pinky && !f.thumb;
    },
  },
  {
    word: "HELP",
    description: "Closed fist thumb up on flat palm",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return !f.index && !f.middle && !f.ring && !f.pinky && f.thumb;
    },
  },
  {
    word: "LOVE",
    description: "Arms crossed on chest (ILY hand)",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return f.index && !f.middle && !f.ring && f.pinky && f.thumb;
    },
  },
  {
    word: "WATER",
    description: "W handshape",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return f.index && f.middle && f.ring && !f.pinky && !f.thumb;
    },
  },
  {
    word: "GOOD",
    description: "Thumbs up",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return !f.index && !f.middle && !f.ring && !f.pinky && f.thumb && lm[4].y < lm[8].y;
    },
  },
  {
    word: "BAD",
    description: "Thumbs down",
    condition: (lm) => {
      const f = getFingerStates(lm);
      return !f.index && !f.middle && !f.ring && !f.pinky && f.thumb && lm[4].y > lm[8].y + 0.05;
    },
  },
];

export function recognizeASLWord(landmarks: HandLandmarks): WordGestureResult | null {
  if (!landmarks || landmarks.length < 21) return null;

  for (const sign of WORD_SIGNS) {
    if (sign.condition(landmarks)) {
      return { word: sign.word, confidence: 0.82, description: sign.description };
    }
  }

  return null;
}

const WORD_BUFFER_SIZE = 8;
const wordBuffer: (string | null)[] = [];

export function smoothWordRecognition(landmarks: HandLandmarks): WordGestureResult | null {
  const result = recognizeASLWord(landmarks);
  const detected = result?.word || null;

  wordBuffer.push(detected);
  if (wordBuffer.length > WORD_BUFFER_SIZE) {
    wordBuffer.shift();
  }

  const counts: Record<string, number> = {};
  let maxCount = 0;
  let maxWord: string | null = null;

  for (const g of wordBuffer) {
    if (g) {
      counts[g] = (counts[g] || 0) + 1;
      if (counts[g] > maxCount) {
        maxCount = counts[g];
        maxWord = g;
      }
    }
  }

  const threshold = Math.ceil(WORD_BUFFER_SIZE * 0.65);
  if (maxWord && maxCount >= threshold) {
    const match = WORD_SIGNS.find((s) => s.word === maxWord);
    return {
      word: maxWord,
      confidence: maxCount / WORD_BUFFER_SIZE,
      description: match?.description || maxWord,
    };
  }

  return null;
}

export function smoothGestureRecognition(landmarks: HandLandmarks): GestureResult | null {
  const word = smoothWordRecognition(landmarks);
  if (word) {
    return { letter: word.word, confidence: word.confidence, isWord: true, word: word.word };
  }
  return null;
}

// Sign language animation data for text-to-sign
// Each sign is a sequence of keyframes defining hand/arm positions

export interface KeyframeData {
  time: number; // 0-1 normalized time
  // Finger extensions (0=fully curled, 1=fully extended)
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
  // Hand rotation (degrees)
  wristRotationX: number;
  wristRotationY: number;
  wristRotationZ: number;
  // Hand position offset from neutral
  posX: number;
  posY: number;
  posZ: number;
  // Finger spread (0=together, 1=spread)
  spread: number;
}

export interface SignAnimation {
  word: string;
  duration: number; // ms
  keyframes: KeyframeData[];
  description: string;
}

const neutral: KeyframeData = {
  time: 0,
  thumb: 0.3, index: 0.5, middle: 0.5, ring: 0.5, pinky: 0.5,
  wristRotationX: 0, wristRotationY: 0, wristRotationZ: 0,
  posX: 0, posY: 0, posZ: 0,
  spread: 0,
};

// ASL Alphabet animations
export const LETTER_ANIMATIONS: Record<string, SignAnimation> = {
  A: {
    word: "A", duration: 500, description: "Fist, thumb on side",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.8, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: 10 },
      { ...neutral, time: 1, thumb: 0.8, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: 10 },
    ],
  },
  B: {
    word: "B", duration: 500, description: "Flat hand, fingers up",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 1, pinky: 1, spread: 0, wristRotationY: -15 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 1, pinky: 1, spread: 0, wristRotationY: -15 },
    ],
  },
  C: {
    word: "C", duration: 500, description: "Curved C shape",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.6, index: 0.6, middle: 0.6, ring: 0.6, pinky: 0.6, spread: 0.3, wristRotationY: 20 },
      { ...neutral, time: 1, thumb: 0.6, index: 0.6, middle: 0.6, ring: 0.6, pinky: 0.6, spread: 0.3, wristRotationY: 20 },
    ],
  },
  D: {
    word: "D", duration: 500, description: "Index up, others to thumb",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 1, middle: 0.2, ring: 0.2, pinky: 0.2, wristRotationY: 0 },
      { ...neutral, time: 1, thumb: 0.5, index: 1, middle: 0.2, ring: 0.2, pinky: 0.2, wristRotationY: 0 },
    ],
  },
  E: {
    word: "E", duration: 500, description: "All fingers bent",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.1, index: 0.2, middle: 0.2, ring: 0.2, pinky: 0.2, wristRotationY: -10 },
      { ...neutral, time: 1, thumb: 0.1, index: 0.2, middle: 0.2, ring: 0.2, pinky: 0.2, wristRotationY: -10 },
    ],
  },
  F: {
    word: "F", duration: 500, description: "Index-thumb circle, others up",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.3, index: 0.2, middle: 1, ring: 1, pinky: 1, spread: 0.2, wristRotationY: 0 },
      { ...neutral, time: 1, thumb: 0.3, index: 0.2, middle: 1, ring: 1, pinky: 1, spread: 0.2, wristRotationY: 0 },
    ],
  },
  G: {
    word: "G", duration: 500, description: "Index points side",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.8, index: 1, middle: 0, ring: 0, pinky: 0, wristRotationZ: 90 },
      { ...neutral, time: 1, thumb: 0.8, index: 1, middle: 0, ring: 0, pinky: 0, wristRotationZ: 90 },
    ],
  },
  H: {
    word: "H", duration: 500, description: "Index and middle out horizontal",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, wristRotationZ: 90, spread: 0 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, wristRotationZ: 90, spread: 0 },
    ],
  },
  I: {
    word: "I", duration: 500, description: "Pinky up",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 0, middle: 0, ring: 0, pinky: 1, wristRotationY: 0 },
      { ...neutral, time: 1, thumb: 0.5, index: 0, middle: 0, ring: 0, pinky: 1, wristRotationY: 0 },
    ],
  },
  J: {
    word: "J", duration: 800, description: "Pinky traces J",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 0, middle: 0, ring: 0, pinky: 1, posX: 0.1, posY: 0 },
      { ...neutral, time: 0.5, thumb: 0.5, index: 0, middle: 0, ring: 0, pinky: 1, posX: -0.1, posY: 0.1 },
      { ...neutral, time: 1, thumb: 0.5, index: 0, middle: 0, ring: 0, pinky: 1, posX: 0, posY: 0.2 },
    ],
  },
  K: {
    word: "K", duration: 500, description: "Index and middle up, thumb between",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.7, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.4 },
      { ...neutral, time: 1, thumb: 0.7, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.4 },
    ],
  },
  L: {
    word: "L", duration: 500, description: "L shape - index up, thumb out",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0, spread: 0.8 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 0, ring: 0, pinky: 0, spread: 0.8 },
    ],
  },
  M: {
    word: "M", duration: 500, description: "Three fingers over thumb",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 0.1, middle: 0.1, ring: 0.1, pinky: 0, wristRotationY: -10 },
      { ...neutral, time: 1, thumb: 0.2, index: 0.1, middle: 0.1, ring: 0.1, pinky: 0, wristRotationY: -10 },
    ],
  },
  N: {
    word: "N", duration: 500, description: "Two fingers over thumb",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.3, index: 0.1, middle: 0.1, ring: 0, pinky: 0, wristRotationY: -10 },
      { ...neutral, time: 1, thumb: 0.3, index: 0.1, middle: 0.1, ring: 0, pinky: 0, wristRotationY: -10 },
    ],
  },
  O: {
    word: "O", duration: 500, description: "All fingers form O",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 0.5, middle: 0.5, ring: 0.5, pinky: 0.5, wristRotationY: 5 },
      { ...neutral, time: 1, thumb: 0.5, index: 0.5, middle: 0.5, ring: 0.5, pinky: 0.5, wristRotationY: 5 },
    ],
  },
  P: {
    word: "P", duration: 500, description: "Index down, thumb out",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.8, index: 0.8, middle: 0, ring: 0, pinky: 0, wristRotationX: -45 },
      { ...neutral, time: 1, thumb: 0.8, index: 0.8, middle: 0, ring: 0, pinky: 0, wristRotationX: -45 },
    ],
  },
  Q: {
    word: "Q", duration: 500, description: "Index down, thumb under",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.6, index: 0.9, middle: 0, ring: 0, pinky: 0, wristRotationX: -60 },
      { ...neutral, time: 1, thumb: 0.6, index: 0.9, middle: 0, ring: 0, pinky: 0, wristRotationX: -60 },
    ],
  },
  R: {
    word: "R", duration: 500, description: "Index and middle crossed",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: -0.1 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: -0.1 },
    ],
  },
  S: {
    word: "S", duration: 500, description: "Fist, thumb over fingers",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.4, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: -5 },
      { ...neutral, time: 1, thumb: 0.4, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: -5 },
    ],
  },
  T: {
    word: "T", duration: 500, description: "Thumb between index and middle",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.6, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: -15 },
      { ...neutral, time: 1, thumb: 0.6, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationY: -15 },
    ],
  },
  U: {
    word: "U", duration: 500, description: "Index and middle up together",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0 },
    ],
  },
  V: {
    word: "V", duration: 500, description: "Peace / victory sign",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.5 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.5 },
    ],
  },
  W: {
    word: "W", duration: 500, description: "Three fingers up spread",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 1, ring: 1, pinky: 0, spread: 0.4 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 1, ring: 1, pinky: 0, spread: 0.4 },
    ],
  },
  X: {
    word: "X", duration: 500, description: "Index hook",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 0.4, middle: 0, ring: 0, pinky: 0, wristRotationY: 5 },
      { ...neutral, time: 1, thumb: 0.5, index: 0.4, middle: 0, ring: 0, pinky: 0, wristRotationY: 5 },
    ],
  },
  Y: {
    word: "Y", duration: 500, description: "Thumb and pinky out",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 1, spread: 0 },
      { ...neutral, time: 1, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 1, spread: 0 },
    ],
  },
  Z: {
    word: "Z", duration: 800, description: "Index traces Z",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.2, index: 1, middle: 0, ring: 0, pinky: 0, posX: -0.1, posY: 0.1 },
      { ...neutral, time: 0.33, thumb: 0.2, index: 1, middle: 0, ring: 0, pinky: 0, posX: 0.1, posY: 0.1 },
      { ...neutral, time: 0.66, thumb: 0.2, index: 1, middle: 0, ring: 0, pinky: 0, posX: -0.1, posY: -0.1 },
      { ...neutral, time: 1, thumb: 0.2, index: 1, middle: 0, ring: 0, pinky: 0, posX: 0.1, posY: -0.1 },
    ],
  },
};

// Common word animations
export const WORD_ANIMATIONS: Record<string, SignAnimation> = {
  HELLO: {
    word: "HELLO", duration: 1200, description: "Wave from forehead",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.2, wristRotationY: -20 },
      { ...neutral, time: 0.5, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.2, wristRotationY: 20 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.2, wristRotationY: -20 },
    ],
  },
  HI: {
    word: "HI", duration: 800, description: "Quick wave",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.15, wristRotationY: -15 },
      { ...neutral, time: 0.5, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.15, wristRotationY: 15 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posY: 0.15, wristRotationY: 0 },
    ],
  },
  YES: {
    word: "YES", duration: 800, description: "Fist nod",
    keyframes: [
      { ...neutral, time: 0, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posY: 0.05 },
      { ...neutral, time: 0.5, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posY: -0.05 },
      { ...neutral, time: 1, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posY: 0 },
    ],
  },
  NO: {
    word: "NO", duration: 800, description: "Index-middle tap together",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.3 },
      { ...neutral, time: 0.5, thumb: 0.5, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0 },
      { ...neutral, time: 1, thumb: 0.5, index: 1, middle: 1, ring: 0, pinky: 0, spread: 0.3 },
    ],
  },
  PLEASE: {
    word: "PLEASE", duration: 1500, description: "Hand circles on chest",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posX: 0, posY: 0 },
      { ...neutral, time: 0.25, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posX: 0.1, posY: 0.1 },
      { ...neutral, time: 0.5, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posX: 0, posY: 0.15 },
      { ...neutral, time: 0.75, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posX: -0.1, posY: 0.1 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posX: 0, posY: 0 },
    ],
  },
  THANK: {
    word: "THANK", duration: 1000, description: "Flat hand from chin forward",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posZ: 0.1, posY: 0.1, wristRotationX: 20 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 1, ring: 1, pinky: 1, posZ: -0.1, posY: 0, wristRotationX: 0 },
    ],
  },
  YOU: {
    word: "YOU", duration: 600, description: "Point forward",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: -0.1 },
      { ...neutral, time: 1, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: -0.2 },
    ],
  },
  ME: {
    word: "ME", duration: 600, description: "Point to self",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: 0.05 },
      { ...neutral, time: 1, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: 0.1 },
    ],
  },
  I: {
    word: "I", duration: 500, description: "Point to self",
    keyframes: [
      { ...neutral, time: 0, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: 0.1 },
      { ...neutral, time: 1, thumb: 0.5, index: 1, middle: 0, ring: 0, pinky: 0, posZ: 0.1 },
    ],
  },
  LOVE: {
    word: "LOVE", duration: 1000, description: "ILY hand sign",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 1, middle: 0, ring: 0, pinky: 1 },
      { ...neutral, time: 1, thumb: 1, index: 1, middle: 0, ring: 0, pinky: 1 },
    ],
  },
  SORRY: {
    word: "SORRY", duration: 1500, description: "Fist circles on chest",
    keyframes: [
      { ...neutral, time: 0, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posX: 0, posY: 0 },
      { ...neutral, time: 0.5, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posX: 0.1, posY: 0.1 },
      { ...neutral, time: 1, thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0, posX: 0, posY: 0 },
    ],
  },
  HELP: {
    word: "HELP", duration: 1000, description: "Thumbs up on palm, lift",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, posY: -0.1 },
      { ...neutral, time: 1, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, posY: 0.1 },
    ],
  },
  GOOD: {
    word: "GOOD", duration: 800, description: "Thumbs up",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0 },
      { ...neutral, time: 1, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0 },
    ],
  },
  BAD: {
    word: "BAD", duration: 800, description: "Thumbs down",
    keyframes: [
      { ...neutral, time: 0, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationZ: 180 },
      { ...neutral, time: 1, thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0, wristRotationZ: 180 },
    ],
  },
};

// Convert text to sequence of sign animations
export function textToSignSequence(text: string): SignAnimation[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const sequence: SignAnimation[] = [];

  for (const word of words) {
    // Check if we have a full word animation
    if (WORD_ANIMATIONS[word]) {
      sequence.push(WORD_ANIMATIONS[word]);
      continue;
    }

    // Fingerspell the word letter by letter
    for (const char of word) {
      if (LETTER_ANIMATIONS[char]) {
        sequence.push(LETTER_ANIMATIONS[char]);
      }
    }

    // Add small pause between words
    sequence.push({
      word: " ", duration: 300, description: "pause",
      keyframes: [{ ...neutral, time: 0 }, { ...neutral, time: 1 }],
    });
  }

  return sequence;
}

// Interpolate between two keyframes
export function interpolateKeyframe(a: KeyframeData, b: KeyframeData, t: number): KeyframeData {
  const lerp = (x: number, y: number) => x + (y - x) * t;
  return {
    time: t,
    thumb: lerp(a.thumb, b.thumb),
    index: lerp(a.index, b.index),
    middle: lerp(a.middle, b.middle),
    ring: lerp(a.ring, b.ring),
    pinky: lerp(a.pinky, b.pinky),
    wristRotationX: lerp(a.wristRotationX, b.wristRotationX),
    wristRotationY: lerp(a.wristRotationY, b.wristRotationY),
    wristRotationZ: lerp(a.wristRotationZ, b.wristRotationZ),
    posX: lerp(a.posX, b.posX),
    posY: lerp(a.posY, b.posY),
    posZ: lerp(a.posZ, b.posZ),
    spread: lerp(a.spread, b.spread),
  };
}

export function getCurrentKeyframe(animation: SignAnimation, progress: number): KeyframeData {
  const { keyframes } = animation;
  if (keyframes.length === 1) return keyframes[0];

  let lower = keyframes[0];
  let upper = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (progress >= keyframes[i].time && progress <= keyframes[i + 1].time) {
      lower = keyframes[i];
      upper = keyframes[i + 1];
      break;
    }
  }

  const segmentDuration = upper.time - lower.time;
  const localT = segmentDuration === 0 ? 0 : (progress - lower.time) / segmentDuration;
  const eased = localT < 0.5 ? 2 * localT * localT : -1 + (4 - 2 * localT) * localT;

  return interpolateKeyframe(lower, upper, eased);
}

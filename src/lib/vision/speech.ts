// VisionMate speech + alert logic.
// Expects COCO-SSD style predictions: { class, score, bbox: [x, y, width, height] }

export type Prediction = {
  class: string;
  score: number;
  bbox: [number, number, number, number];
};

// ---------- Priority levels ----------
export const DANGER = 3; // vehicles, sharp objects
export const OBSTACLE = 2; // things you can bump into
export const INFO = 1; // everything else
export type Priority = typeof DANGER | typeof OBSTACLE | typeof INFO;

export const DANGER_LIST = [
  "car",
  "truck",
  "bus",
  "motorcycle",
  "bicycle",
  "train",
  "knife",
  "scissors",
  "fire hydrant",
];
export const OBSTACLE_LIST = [
  "person",
  "chair",
  "couch",
  "bed",
  "dining table",
  "bench",
  "potted plant",
  "suitcase",
  "backpack",
  "dog",
  "cat",
];

// Cooldown (ms) so the same alert is not repeated constantly
function cooldownFor(priority: Priority): number {
  if (priority === DANGER) return 2000;
  if (priority === OBSTACLE) return 4000;
  return 8000;
}
const SCENE_COOLDOWN = 10000;

const lastSpoken = new Map<string, number>(); // key -> timestamp
let lastSceneTime = 0;
let currentPriority = 0;

// ---------- Helpers ----------
const NAMES: Record<string, string> = {
  "dining table": "table",
  "cell phone": "phone",
  bottle: "water bottle",
  tv: "television",
  "potted plant": "plant",
};
export const friendly = (label: string): string => NAMES[label] ?? label;
const article = (word: string): string => (/^[aeiou]/i.test(word) ? "an " : "a ") + word;

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + (items[items.length - 1] ?? "");
}

export function getPriority(label: string): Priority {
  if (DANGER_LIST.includes(label)) return DANGER;
  if (OBSTACLE_LIST.includes(label)) return OBSTACLE;
  return INFO;
}

// Position phrase from the box centre (left / centre / right)
export function getPosition(bbox: Prediction["bbox"], videoWidth: number): string {
  const [x, , w] = bbox;
  const ratio = (x + w / 2) / videoWidth;
  if (ratio < 0.2) return "on your left";
  if (ratio < 0.4) return "slightly to your left";
  if (ratio <= 0.6) return "directly ahead";
  if (ratio <= 0.8) return "slightly to your right";
  return "on your right";
}

// Rough closeness: how much of the frame the box fills
export function isClose(bbox: Prediction["bbox"], videoWidth: number, videoHeight: number): boolean {
  const [, , w, h] = bbox;
  return (w * h) / (videoWidth * videoHeight) > 0.3;
}

function describe(pred: Prediction, videoWidth: number, videoHeight: number) {
  return {
    label: pred.class,
    name: friendly(pred.class),
    priority: getPriority(pred.class),
    position: getPosition(pred.bbox, videoWidth),
    close: isClose(pred.bbox, videoWidth, videoHeight),
    area: pred.bbox[2] * pred.bbox[3],
  };
}

// ---------- Speaking ----------
let activeUtterance: SpeechSynthesisUtterance | null = null;

export function speak(text: string, priority: Priority = INFO): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  // Don't let low-priority speech interrupt something more important
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    if (priority <= currentPriority) return;
    speechSynthesis.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 1;

  // Only reset the priority if this utterance is still the current one,
  // so a cancelled older utterance can't wipe the priority of a newer one.
  const finish = () => {
    if (activeUtterance === utterance) {
      activeUtterance = null;
      currentPriority = 0;
    }
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  activeUtterance = utterance;
  currentPriority = priority;
  speechSynthesis.speak(utterance);

  // Vibration backup for danger alerts
  if (priority === DANGER && typeof navigator.vibrate === "function") {
    navigator.vibrate([200, 100, 200]);
  }
}

// Call once from a click handler (e.g. "Start camera") so browsers allow speech later.
export function unlockSpeech(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const silent = new SpeechSynthesisUtterance(" ");
  silent.volume = 0;
  speechSynthesis.speak(silent);
}

// Call when the camera stops: silence everything and reset alert state.
export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel();
  activeUtterance = null;
  currentPriority = 0;
  lastSpoken.clear();
  lastSceneTime = 0;
}

function cooledDown(key: string, priority: Priority): boolean {
  const now = Date.now();
  if (now - (lastSpoken.get(key) ?? 0) < cooldownFor(priority)) return false;
  lastSpoken.set(key, now);
  return true;
}

// Natural description of the whole scene
export function describeScene(labels: string[]): string | null {
  const set = new Set(labels);
  let place: string | null = null;

  if (set.has("dining table") && (set.has("laptop") || set.has("book"))) place = "study table";
  else if (set.has("dining table")) place = "table";
  else if (set.has("bed")) place = "bedroom";
  else if (set.has("couch") || set.has("tv")) place = "living room";
  else if (set.has("refrigerator") || set.has("oven") || set.has("sink")) place = "kitchen";

  const placeLabels = ["dining table", "bed", "couch", "refrigerator", "oven", "sink"];
  const rest = [...set]
    .filter((l) => !placeLabels.includes(l))
    .slice(0, 4)
    .map(friendly)
    .map(article);

  if (place && rest.length) return `You are looking at ${article(place)} with ${joinList(rest)}.`;
  if (place) return `You are looking at ${article(place)}.`;
  if (rest.length) return `I can see ${joinList(rest)}.`;
  return null;
}

// What should be said for this frame, if anything (pure: no cooldowns, no speech).
export function chooseAlert(
  predictions: Prediction[],
  videoWidth: number,
  videoHeight: number,
): { kind: "alert"; key: string; text: string; priority: Priority } | { kind: "scene"; text: string } | null {
  const items = predictions
    .filter((p) => p.score >= 0.6)
    .map((p) => describe(p, videoWidth, videoHeight))
    .sort((a, b) => b.priority - a.priority || b.area - a.area);

  const top = items[0];
  if (!top) return null;

  // Important things first, one at a time
  if (top.priority === DANGER || (top.priority === OBSTACLE && top.close)) {
    const prefix = top.priority === DANGER ? "Warning! " : "";
    const near = top.close ? ", very close" : "";
    const sentence = `${article(top.name)} ${top.position}${near}.`;
    return {
      kind: "alert",
      key: `${top.label}-${top.position}`,
      text: prefix + sentence.charAt(0).toUpperCase() + sentence.slice(1),
      priority: top.priority,
    };
  }

  const scene = describeScene(items.map((i) => i.label));
  return scene ? { kind: "scene", text: scene } : null;
}

// ---------- Main entry point ----------
export function handleDetections(predictions: Prediction[], videoWidth: number, videoHeight: number): void {
  const choice = chooseAlert(predictions, videoWidth, videoHeight);
  if (!choice) return;

  if (choice.kind === "alert") {
    if (!cooledDown(choice.key, choice.priority)) return;
    speak(choice.text, choice.priority);
    return;
  }

  // Otherwise give a calm summary of the scene now and then
  const now = Date.now();
  if (now - lastSceneTime < SCENE_COOLDOWN) return;
  lastSceneTime = now;
  speak(choice.text, INFO);
}

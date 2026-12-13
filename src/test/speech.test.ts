import { describe, expect, it } from "vitest";

import {
  DANGER,
  INFO,
  OBSTACLE,
  chooseAlert,
  describeScene,
  getPosition,
  getPriority,
  type Prediction,
} from "@/lib/vision/speech";

const W = 640;
const H = 480;
const box = (cls: string, x: number, w: number, h = 100, score = 0.9): Prediction => ({
  class: cls,
  score,
  bbox: [x, 0, w, h],
});

describe("VisionMate alert rules", () => {
  it("ranks vehicles and sharp objects as danger, bump-into things as obstacles", () => {
    expect(getPriority("car")).toBe(DANGER);
    expect(getPriority("knife")).toBe(DANGER);
    expect(getPriority("chair")).toBe(OBSTACLE);
    expect(getPriority("laptop")).toBe(INFO);
  });

  it("names the direction from where the object sits in the picture", () => {
    expect(getPosition([0, 0, 64, 10], W)).toBe("on your left");
    expect(getPosition([160, 0, 64, 10], W)).toBe("slightly to your left");
    expect(getPosition([288, 0, 64, 10], W)).toBe("directly ahead");
    expect(getPosition([416, 0, 64, 10], W)).toBe("slightly to your right");
    expect(getPosition([576, 0, 64, 10], W)).toBe("on your right");
  });

  it("warns about a danger before anything else in view", () => {
    const alert = chooseAlert([box("person", 280, 80), box("car", 560, 60)], W, H);
    expect(alert).toMatchObject({ kind: "alert", text: "Warning! A car on your right.", priority: DANGER });
  });

  it("announces an obstacle only when it is close, otherwise describes the scene", () => {
    const close = chooseAlert([box("chair", 100, 440, 400)], W, H);
    expect(close).toMatchObject({ kind: "alert", text: "A chair directly ahead, very close." });

    const far = chooseAlert([box("chair", 280, 80)], W, H);
    expect(far).toEqual({ kind: "scene", text: "I can see a chair." });
  });

  it("ignores predictions under 60% confidence when speaking", () => {
    expect(chooseAlert([box("car", 0, 60, 100, 0.58)], W, H)).toBeNull();
  });

  it("describes a recognised place with what is on it", () => {
    expect(describeScene(["dining table", "laptop", "book"])).toBe(
      "You are looking at a study table with a laptop and a book.",
    );
    expect(describeScene(["tv"])).toBe("You are looking at a living room with a television.");
  });
});

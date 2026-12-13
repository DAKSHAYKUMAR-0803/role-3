import type { ObjectDetection } from "@tensorflow-models/coco-ssd";

// TensorFlow.js only runs in the browser: load it on demand, never at module scope.
let modelPromise: Promise<ObjectDetection> | null = null;

export function loadDetectionModel(): Promise<ObjectDetection> {
  modelPromise ??= (async () => {
    const tf = await import("@tensorflow/tfjs");

    // Prefer WebGL for browser acceleration. Use CPU if WebGL cannot be selected.
    let webglSelected = false;
    try {
      webglSelected = await tf.setBackend("webgl");
    } catch (backendError) {
      console.warn("WebGL backend unavailable; using CPU instead:", backendError);
    }
    if (!webglSelected) await tf.setBackend("cpu");
    await tf.ready();

    const cocoSsd = await import("@tensorflow-models/coco-ssd");
    return cocoSsd.load({ base: "lite_mobilenet_v2" });
  })();
  modelPromise.catch(() => {
    modelPromise = null; // allow a retry after a failed download
  });
  return modelPromise;
}

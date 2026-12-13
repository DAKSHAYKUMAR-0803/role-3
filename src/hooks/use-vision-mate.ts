import type { ObjectDetection } from "@tensorflow-models/coco-ssd";
import { useCallback, useEffect, useRef, useState } from "react";

import { loadDetectionModel } from "@/lib/vision/detector";
import { handleDetections, stopSpeaking, type Prediction } from "@/lib/vision/speech";

export type ModelState = "loading" | "ready" | "error";

const DETECTION_INTERVAL = 160; // Aim for about 6 detection passes per second.
const MINIMUM_CONFIDENCE = 0.55; // Ignore predictions below 55% confidence.

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

// Draw a rectangle and label for every detected object.
function drawPredictions(
  context: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  predictions: Prediction[],
) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineWidth = Math.max(2, canvas.width / 320);
  context.font = `600 ${Math.max(14, canvas.width / 42)}px Manrope, Arial, sans-serif`;
  context.textBaseline = "top";

  for (const prediction of predictions) {
    const [x, y, width, height] = prediction.bbox;
    const label = `${prediction.class} ${(prediction.score * 100).toFixed(0)}%`;
    const labelWidth = context.measureText(label).width + 16;
    const labelHeight = Math.max(26, canvas.width / 22);
    const labelY = Math.max(0, y - labelHeight);

    context.strokeStyle = "#00E5FF";
    context.fillStyle = "rgba(5, 8, 22, 0.88)";
    context.strokeRect(x, y, width, height);
    context.fillRect(x, labelY, labelWidth, labelHeight);
    context.fillStyle = "#ffffff";
    context.fillText(label, x + 8, labelY + 5);
  }
}

export function useVisionMate() {
  const [modelState, setModelState] = useState<ModelState>("loading");
  const [status, setStatus] = useState("Waiting for the model to load.");
  const [cameraOn, setCameraOn] = useState(false);
  const [count, setCount] = useState(0);
  // null = nothing scanned yet; [] = scanned, nothing found.
  const [objects, setObjects] = useState<string[] | null>(null);

  const modelRef = useRef<ObjectDetection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const elementsRef = useRef<{ video: HTMLVideoElement; canvas: HTMLCanvasElement } | null>(null);
  const runningRef = useRef(false);
  const frameIdRef = useRef<number | null>(null);
  const lastDetectionRef = useRef(0);
  const sessionRef = useRef(0); // Changes on every start and stop.
  const shownRef = useRef<string | null>(null);

  // Load the TensorFlow.js backend and the pretrained COCO-SSD model.
  useEffect(() => {
    let cancelled = false;
    setStatus(
      "Loading the pretrained object-detection model. This may take a little while the first time.",
    );
    loadDetectionModel()
      .then((model) => {
        if (cancelled) return;
        modelRef.current = model;
        setModelState("ready");
        setStatus("Model loaded. Select “Start camera” to begin detecting objects.");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Model loading error:", error);
        setModelState("error");
        setStatus(`Could not load the model: ${errorMessage(error)}`);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Stop the camera and cancel the repeating detection loop.
  const stop = useCallback(() => {
    runningRef.current = false;
    sessionRef.current++;
    stopSpeaking();
    if (frameIdRef.current !== null) {
      cancelAnimationFrame(frameIdRef.current);
      frameIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    const elements = elementsRef.current;
    if (elements) {
      elements.video.pause();
      elements.video.srcObject = null;
      elements.canvas
        .getContext("2d")
        ?.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
    }
    setCameraOn(false);
    setCount(0);
    shownRef.current = null;
    setObjects(null);
    if (modelRef.current) setStatus("Camera stopped. The model is still loaded and ready.");
  }, []);

  // Ask the browser for camera permission, show the stream and start detecting.
  const start = useCallback(
    async (video: HTMLVideoElement, canvas: HTMLCanvasElement, frame: HTMLElement) => {
      const model = modelRef.current;
      const context = canvas.getContext("2d");
      if (!model || !context) return;

      const session = ++sessionRef.current;
      elementsRef.current = { video, canvas };
      setStatus("Requesting camera permission…");

      // Run the model on the current video frame, then draw its predictions.
      const runDetectionFrame = async () => {
        if (!runningRef.current) return;
        const schedule = () => {
          frameIdRef.current = requestAnimationFrame(() => void runDetectionFrame());
        };

        const now = performance.now();
        if (now - lastDetectionRef.current < DETECTION_INTERVAL) {
          schedule();
          return;
        }
        lastDetectionRef.current = now;
        const frameSession = sessionRef.current;

        try {
          const predictions = await model.detect(video, 20, MINIMUM_CONFIDENCE);
          if (frameSession !== sessionRef.current) return; // Stopped while detecting.
          drawPredictions(context, canvas, predictions);

          // Rebuild the list only when the names change, so screen-reader focus stays put.
          setCount(predictions.length);
          const names = predictions.map((p) => p.class).sort();
          const key = names.join();
          if (key !== shownRef.current) {
            shownRef.current = key;
            setObjects(names);
          }

          handleDetections(predictions, video.videoWidth, video.videoHeight);
        } catch (error) {
          console.error("Detection error:", error);
          stop();
          setStatus(`Detection error: ${errorMessage(error)}`);
          return;
        }

        if (runningRef.current) schedule();
      };

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(
            "Camera access is unavailable. Open this app through HTTPS in a supported browser.",
          );
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        // Back was pressed while the camera was opening.
        if (session !== sessionRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;

        video.srcObject = stream;
        await new Promise<void>((resolve) => {
          if (video.readyState >= 1) resolve();
          else video.addEventListener("loadedmetadata", () => resolve(), { once: true });
        });
        await video.play();
        if (session !== sessionRef.current) return;

        // Match the drawing canvas to the real video dimensions.
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        frame.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;

        setCameraOn(true);
        setStatus("Camera running. Looking for objects…");

        runningRef.current = true;
        lastDetectionRef.current = 0;
        void runDetectionFrame();
      } catch (error) {
        if (session !== sessionRef.current) return;
        console.error("Camera error:", error);
        stop();
        setStatus(`Camera could not start: ${errorMessage(error)}`);
      }
    },
    [stop],
  );

  return { modelState, status, cameraOn, count, objects, start, stop };
}

export type VisionMate = ReturnType<typeof useVisionMate>;

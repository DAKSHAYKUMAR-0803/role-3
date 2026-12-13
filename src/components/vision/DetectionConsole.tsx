import { Camera, Loader2, TriangleAlert } from "lucide-react";
import type { RefObject } from "react";

import type { VisionMate } from "@/hooks/use-vision-mate";

const MODEL_LABEL = {
  loading: "Loading AI model…",
  ready: "Model ready",
  error: "Model failed to load",
} as const;

// Home state of the detector: status, the demo warning and the big Start button.
export function DetectionConsole({
  vision,
  onStart,
  startRef,
}: {
  vision: VisionMate;
  onStart: () => void;
  startRef: RefObject<HTMLButtonElement | null>;
}) {
  const ready = vision.modelState === "ready";

  return (
    <div className="glass glow-ring relative overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-stretch">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap gap-2.5 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3.5 py-1.5">
              {vision.modelState === "loading" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
              ) : (
                <span
                  className={`h-2 w-2 rounded-full ${ready ? "bg-success pulse-dot" : "bg-destructive"}`}
                  aria-hidden="true"
                />
              )}
              <span className="text-muted-foreground">AI model:</span>
              <span className="font-semibold">{MODEL_LABEL[vision.modelState]}</span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-muted-foreground" aria-hidden="true" />
              <span className="text-muted-foreground">Camera:</span>
              <span className="font-semibold">Off</span>
            </span>
          </div>

          <p role="status" className="min-h-12 text-base leading-relaxed text-foreground sm:text-lg">
            {vision.status}
          </p>

          <button
            ref={startRef}
            type="button"
            onClick={onStart}
            disabled={!ready}
            className="btn-start group flex min-h-[32vh] w-full flex-col items-center justify-center gap-3 rounded-2xl px-6 py-8 font-display text-3xl font-semibold sm:text-4xl lg:min-h-56"
          >
            <Camera
              className="h-10 w-10 transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
              aria-hidden="true"
            />
            Start camera
          </button>

          <p className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm leading-relaxed text-foreground sm:text-base">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <span>
              This is a demo, not a navigation system. It does not measure distance or tell you
              whether a path is safe.
            </span>
          </p>
        </div>

        <div
          className="viewfinder relative hidden min-h-80 overflow-hidden rounded-2xl border border-border bg-surface lg:block"
          aria-hidden="true"
        >
          <div className="bg-grid absolute inset-0 opacity-60" />
          {ready && <div className="scan-sweep" />}
          <span className="corner left-4 top-4 border-l-2 border-t-2" />
          <span className="corner right-4 top-4 border-r-2 border-t-2" />
          <span className="corner bottom-4 left-4 border-b-2 border-l-2" />
          <span className="corner bottom-4 right-4 border-b-2 border-r-2" />
          <div className="absolute inset-0 grid place-items-center p-8 text-center text-muted-foreground">
            Camera preview will appear here.
          </div>
        </div>
      </div>
    </div>
  );
}

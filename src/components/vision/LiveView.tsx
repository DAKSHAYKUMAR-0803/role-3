import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";

import { Logo } from "@/components/site/Logo";
import type { VisionMate } from "@/hooks/use-vision-mate";
import { DANGER, OBSTACLE, getPriority } from "@/lib/vision/speech";

const KIND = {
  hazard: { label: "Hazard", dot: "bg-destructive", row: "border-destructive/40 bg-destructive/10" },
  obstacle: { label: "Obstacle", dot: "bg-warning", row: "border-warning/35 bg-warning/10" },
  object: { label: "Object", dot: "bg-primary", row: "border-border bg-secondary/50" },
} as const;

function kindOf(name: string) {
  const priority = getPriority(name);
  if (priority === DANGER) return KIND.hazard;
  if (priority === OBSTACLE) return KIND.obstacle;
  return KIND.object;
}

// The camera screen: one full view with the Stop button, live video and the detected list.
export function LiveView({ vision, onStop }: { vision: VisionMate; onStop: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef<HTMLButtonElement>(null);
  const { start, stop } = vision;

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!video || !canvas || !frame) return;

    stopRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    void start(video, canvas, frame);

    return () => {
      document.body.style.overflow = previousOverflow;
      stop();
    };
  }, [start, stop]);

  const names = vision.objects;

  return (
    <section
      aria-label="Camera"
      className="fixed inset-0 z-50 overflow-y-auto bg-background"
    >
      <div className="aurora absolute" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col gap-4 p-4 sm:gap-5 sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Logo />
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-secondary/60 px-3.5 py-1.5 text-sm">
            <span
              className={`h-2 w-2 rounded-full ${vision.cameraOn ? "bg-success pulse-dot" : "bg-muted-foreground"}`}
              aria-hidden="true"
            />
            <span className="text-muted-foreground">Camera:</span>
            <span className="font-semibold">{vision.cameraOn ? "On" : "Off"}</span>
          </span>
        </div>

        <p role="status" className="min-h-7 text-base leading-relaxed sm:text-lg">
          {vision.status}
        </p>

        <button
          ref={stopRef}
          type="button"
          onClick={onStop}
          className="btn-stop flex min-h-[22vh] w-full items-center justify-center gap-3 rounded-2xl px-6 py-6 font-display text-2xl font-semibold sm:text-3xl lg:min-h-24"
        >
          <ArrowLeft className="h-8 w-8 shrink-0" aria-hidden="true" />
          Stop and go back
        </button>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)] lg:items-start lg:gap-6">
          <div
            ref={frameRef}
            className="viewfinder glow-ring relative aspect-[4/3] min-h-48 w-full overflow-hidden rounded-2xl bg-surface"
            aria-hidden="true"
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-contain"
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            />
            {vision.cameraOn ? (
              <div className="scan-sweep" />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-4 text-center text-muted-foreground">
                Camera preview will appear here.
              </div>
            )}
            <span className="corner left-3 top-3 border-l-2 border-t-2" />
            <span className="corner right-3 top-3 border-r-2 border-t-2" />
            <span className="corner bottom-3 left-3 border-b-2 border-l-2" />
            <span className="corner bottom-3 right-3 border-b-2 border-r-2" />
          </div>

          <div className="glass rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold">
              Detected objects (<span>{vision.count}</span>)
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {names === null || names.length === 0 ? (
                <li className="rounded-xl border border-border bg-secondary/50 px-4 py-3 text-lg text-muted-foreground">
                  {names === null ? "No detections yet" : "No objects detected"}
                </li>
              ) : (
                names.map((name, index) => {
                  const kind = kindOf(name);
                  return (
                    <li
                      key={`${name}-${index}`}
                      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-4 py-3 text-lg ${kind.row}`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${kind.dot}`} aria-hidden="true" />
                      <span className="truncate font-semibold">{name}</span>
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">
                        {kind.label}
                      </span>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

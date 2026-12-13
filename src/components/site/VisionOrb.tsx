import { useEffect, useRef } from "react";

// Fixed positions so the server and browser render the same particles.
const PARTICLES = [
  [8, 22, 0], [18, 70, 1.2], [26, 8, 2.1], [34, 88, 0.6], [46, 3, 1.7], [58, 94, 2.6],
  [70, 10, 0.9], [80, 82, 1.4], [90, 30, 2.3], [94, 60, 0.3], [4, 48, 1.9], [64, 50, 2.9],
] as const;

// CSS-only 3D "lens" with scanning rings. No WebGL here, so the GPU stays free for detection.
export function VisionOrb() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        stage.style.setProperty("--mx", String((event.clientX / window.innerWidth) * 2 - 1));
        stage.style.setProperty("--my", String((event.clientY / window.innerHeight) * 2 - 1));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={stageRef} className="orb-stage" aria-hidden="true">
      <div className="orb-halo" />
      <div className="orb-tilt">
        <div className="orb-ring orb-ring-3" />
        <div className="orb-ring orb-ring-1" />
        <div className="orb-ring orb-ring-2" />

        <div className="orb-core">
          <div className="orb-lens">
            <div className="orb-iris" />
            <div className="orb-pupil" />
            <div className="orb-glint" />
            <div className="orb-scan" />
          </div>
        </div>

        {PARTICLES.map(([left, top, delay]) => (
          <span
            key={`${left}-${top}`}
            className="orb-particle"
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
          />
        ))}

        <div className="orb-chip glass left-0 top-[14%]" style={{ animationDelay: "0s" }}>
          <span className="h-2 w-2 rounded-full bg-primary" />
          person · directly ahead
        </div>
        <div
          className="orb-chip glass right-0 top-[40%] max-sm:hidden"
          style={{ animationDelay: "1.4s" }}
        >
          <span className="h-2 w-2 rounded-full bg-warning" />
          chair · on your left
        </div>
        <div className="orb-chip glass bottom-[10%] left-[8%]" style={{ animationDelay: "2.6s" }}>
          <span className="h-2 w-2 rounded-full bg-destructive" />
          Warning! A car on your right
        </div>
      </div>
    </div>
  );
}

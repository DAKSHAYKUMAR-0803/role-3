import { createFileRoute, useRouter } from "@tanstack/react-router";
import {
  Accessibility,
  ArrowRight,
  Camera,
  Compass,
  Ear,
  Globe,
  Lock,
  MessageSquareText,
  Ruler,
  ShieldAlert,
  Sofa,
  Target,
  TriangleAlert,
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/site/Logo";
import { Reveal } from "@/components/site/Reveal";
import { VisionOrb } from "@/components/site/VisionOrb";
import { DetectionConsole } from "@/components/vision/DetectionConsole";
import { LiveView } from "@/components/vision/LiveView";
import { useVisionMate } from "@/hooks/use-vision-mate";
import { unlockSpeech } from "@/lib/vision/speech";

const TITLE = "VisionMate — hear what your camera sees";
const DESCRIPTION =
  "VisionMate recognises everyday objects through your camera and says what is around you and where, right in your browser.";

export const Route = createFileRoute("/")({
  // `live` is the camera screen, so the phone's Back gesture stops the camera.
  validateSearch: (search: Record<string, unknown>): { live?: boolean } =>
    search["live"] === true || search["live"] === "true" ? { live: true } : {},
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV = [
  { href: "#detect", label: "Detector" },
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#safety", label: "Safety" },
];

const FACTS = [
  { value: "80", label: "everyday object types" },
  { value: "~6×", label: "scans every second" },
  { value: "On-device", label: "video never leaves your phone" },
];

const FEATURES = [
  {
    icon: Compass,
    title: "Tells you where things are",
    text: "Every alert comes with a direction: on your left, slightly to your left, directly ahead, slightly to your right or on your right.",
  },
  {
    icon: ShieldAlert,
    title: "Hazards come first",
    text: "Cars, buses, bicycles, knives and scissors interrupt everything else with a spoken “Warning!” and a vibration on phones that support it.",
  },
  {
    icon: Sofa,
    title: "Close obstacle alerts",
    text: "People, chairs, tables and other things you could bump into are announced when they fill a large part of the view.",
  },
  {
    icon: MessageSquareText,
    title: "Calm scene summaries",
    text: "When nothing is urgent, VisionMate describes the scene now and then, such as “You are looking at a study table with a laptop and a book.”",
  },
  {
    icon: Globe,
    title: "Nothing to install",
    text: "It runs in your browser. Open the page, wait for the AI model to load and start the camera.",
  },
  {
    icon: Accessibility,
    title: "Made for screen readers",
    text: "Two very large buttons, clear status messages, and your phone's Back gesture always stops the camera.",
  },
];

const STEPS = [
  {
    title: "Open VisionMate",
    text: "The AI model loads by itself. The first time can take a little while; the status line tells you when it is ready.",
  },
  {
    title: "Start the camera",
    text: "Press “Start camera” and allow camera access. On a phone, the back camera is used when available.",
  },
  {
    title: "Point and listen",
    text: "VisionMate speaks what it recognises and where it is. Press “Stop and go back”, or use Back, to finish.",
  },
];

const SAFETY = [
  {
    icon: TriangleAlert,
    title: "A demo, not a navigation system",
    text: "Do not rely on VisionMate to move around safely. It cannot tell you whether a path is safe.",
  },
  {
    icon: Ruler,
    title: "It does not measure distance",
    text: "“Very close” only means an object fills a large part of the picture. It is a rough hint, not a measurement.",
  },
  {
    icon: Target,
    title: "It can miss or mislabel things",
    text: "Only objects the model is at least 55% sure about are shown, and only the 80 object types it was trained on.",
  },
  {
    icon: Lock,
    title: "Your video stays with you",
    text: "Recognition happens inside your browser. Camera pictures are not uploaded or saved, and the camera turns off when you stop.",
  },
];

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{text}</p>
    </Reveal>
  );
}

function Index() {
  const { live } = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const vision = useVisionMate();

  // The camera screen only opens from a press, which also unlocks speech in the browser.
  const [armed, setArmed] = useState(false);
  const wasLive = useRef(false);
  const startRef = useRef<HTMLButtonElement>(null);
  const showLive = live === true && armed;

  useEffect(() => {
    if (live && !armed) {
      void navigate({ to: "/", search: {}, replace: true, resetScroll: false });
    } else if (live && armed) {
      wasLive.current = true;
    } else if (!live && wasLive.current) {
      wasLive.current = false;
      setArmed(false);
      startRef.current?.focus();
    }
  }, [live, armed, navigate]);

  const handleStart = () => {
    unlockSpeech();
    setArmed(true);
    void navigate({ to: "/", search: { live: true }, resetScroll: false });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="aurora" aria-hidden="true" />

      <div inert={showLive} className="relative overflow-x-clip">
        <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
          <nav
            aria-label="Main"
            className="glass mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl px-4 py-2.5 md:flex md:justify-between sm:px-5"
          >
            <a href="#top" aria-label="VisionMate home" className="min-w-0 rounded-lg">
              <Logo />
            </a>
            <ul className="hidden items-center gap-1 md:flex">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#detect" className="btn-primary shrink-0 rounded-xl px-4 py-2 text-sm font-semibold">
              Open detector
            </a>
          </nav>
        </header>

        <main id="top">
          {/* Hero */}
          <section className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:pb-24">
            <div className="min-w-0">
              <p
                className="rise inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary sm:text-sm"
                style={{ animationDelay: "0.05s" }}
              >
                <Ear className="h-4 w-4" aria-hidden="true" />
                Spoken object detection
              </p>
              <h1
                className="rise mt-5 font-display text-[2.6rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl"
                style={{ animationDelay: "0.15s" }}
              >
                Hear what your <span className="text-gradient">camera sees.</span>
              </h1>
              <p
                className="rise mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
                style={{ animationDelay: "0.28s" }}
              >
                VisionMate recognises everyday objects through your camera and tells you, out loud,
                what is around you and where — with warnings first for vehicles and sharp objects.
              </p>
              <div
                className="rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: "0.4s" }}
              >
                <a
                  href="#detect"
                  className="btn-primary inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl px-7 text-lg font-semibold"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  Try live detection
                </a>
                <a
                  href="#how"
                  className="btn-ghost inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-7 text-lg font-semibold"
                >
                  How it works
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </div>
              <dl
                className="rise mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3"
                style={{ animationDelay: "0.52s" }}
              >
                {FACTS.map((fact) => (
                  <div key={fact.label} className="glass rounded-2xl px-4 py-3.5">
                    <dt className="sr-only">{fact.label}</dt>
                    <dd>
                      <span className="block font-display text-2xl font-semibold text-foreground">
                        {fact.value}
                      </span>
                      <span className="text-sm text-muted-foreground">{fact.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="orb-enter mx-auto w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[540px] max-lg:order-first max-lg:mb-2">
              <VisionOrb />
            </div>
          </section>

          {/* Detector */}
          <section id="detect" className="section">
            <SectionHeading
              eyebrow="Live detector"
              title="Start the camera and listen"
              text="This is the real thing, running on your device. Wait for the model, press the big button, then point your camera."
            />
            <Reveal className="mx-auto mt-10 max-w-6xl" delay={0.1}>
              <DetectionConsole vision={vision} onStart={handleStart} startRef={startRef} />
            </Reveal>
          </section>

          {/* Features */}
          <section id="features" className="section">
            <SectionHeading
              eyebrow="Features"
              title="Built to say the right thing at the right time"
              text="VisionMate does not read out everything it sees. It decides what matters most and says that first."
            />
            <ul className="mx-auto mt-10 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {FEATURES.map((feature, index) => (
                <li key={feature.title} className="perspective">
                  <Reveal delay={(index % 3) * 0.08} className="h-full">
                    <article className="tilt-card glass h-full rounded-2xl p-6">
                      <span className="icon-tile">
                        <feature.icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-display text-xl font-semibold">{feature.title}</h3>
                      <p className="mt-2.5 leading-relaxed text-muted-foreground">{feature.text}</p>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          {/* How it works */}
          <section id="how" className="section">
            <SectionHeading
              eyebrow="How it works"
              title="Three steps, two buttons"
              text="No account, no setup. Everything you need is on one screen."
            />
            <ol className="mx-auto mt-10 grid max-w-6xl gap-4 lg:grid-cols-3 lg:gap-5">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <Reveal delay={index * 0.1} className="h-full">
                    <div className="glass relative h-full overflow-hidden rounded-2xl p-6 sm:p-7">
                      <span
                        className="text-gradient font-display text-6xl font-semibold leading-none"
                        aria-hidden="true"
                      >
                        0{index + 1}
                      </span>
                      <h3 className="mt-4 font-display text-xl font-semibold">
                        <span className="sr-only">Step {index + 1}: </span>
                        {step.title}
                      </h3>
                      <p className="mt-2.5 leading-relaxed text-muted-foreground">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>

          {/* Safety */}
          <section id="safety" className="section">
            <SectionHeading
              eyebrow="Safety and privacy"
              title="Know what VisionMate can and cannot do"
              text="Please read this before you use it."
            />
            <ul className="mx-auto mt-10 grid max-w-6xl gap-4 sm:grid-cols-2 lg:gap-5">
              {SAFETY.map((item, index) => (
                <li key={item.title}>
                  <Reveal delay={(index % 2) * 0.08} className="h-full">
                    <div className="glass grid h-full grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl p-6">
                      <span className="icon-tile">
                        <item.icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                        <p className="mt-1.5 leading-relaxed text-muted-foreground">{item.text}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="mt-10 border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <Logo />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Spoken object detection in your browser. A demo, not a navigation aid.
              </p>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </footer>
      </div>

      {showLive && <LiveView vision={vision} onStop={() => router.history.back()} />}
    </MotionConfig>
  );
}

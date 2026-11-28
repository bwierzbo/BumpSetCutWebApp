"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Heart,
  RotateCcw,
  Smartphone,
  Star,
  Undo2,
  X,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Phone from "@/components/device/Phone";
import { cn } from "@/lib/utils";
import { demoClips, formatClock } from "@/lib/demo";
import { swipe } from "@/lib/content";

type Action = "save" | "remove" | "favorite";
type Clip = (typeof demoClips)[number];

const exitFor: Record<Action, { x: number; y: number; rotate: number }> = {
  save: { x: 420, y: 0, rotate: 14 },
  remove: { x: -420, y: 0, rotate: -14 },
  favorite: { x: 0, y: -640, rotate: 0 },
};

const status: Record<Action, { label: string; className: string }> = {
  save: { label: "Saved", className: "text-[#15803D]" },
  remove: { label: "Removed", className: "text-[#DC2626]" },
  favorite: { label: "Favorite", className: "text-primary-dark" },
};

/** The rally on top of the deck: drag it, and the direction decides its fate. */
function RallyCard({
  clip,
  playing,
  landscape,
  onDecide,
}: {
  clip: Clip;
  playing: boolean;
  landscape: boolean;
  onDecide: (action: Action) => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const saveHint = useTransform(x, [30, 110], [0, 1]);
  const removeHint = useTransform(x, [-110, -30], [1, 0]);
  const favoriteHint = useTransform(y, [-110, -30], [1, 0]);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing) el.play().catch(() => {});
    else el.pause();
  }, [playing]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.y < -90 && Math.abs(offset.y) > Math.abs(offset.x)) onDecide("favorite");
    else if (offset.x > 90 || velocity.x > 500) onDecide("save");
    else if (offset.x < -90 || velocity.x < -500) onDecide("remove");
  };

  return (
    <motion.div
      drag
      dragSnapToOrigin
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={onDragEnd}
      style={{ x, y, rotate }}
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit="exit"
      variants={{
        exit: (action: Action) => ({
          ...exitFor[action ?? "save"],
          opacity: 0,
          transition: { duration: 0.3, ease: "easeIn" },
        }),
      }}
      className="absolute inset-0 flex cursor-grab touch-none items-center bg-black active:cursor-grabbing"
    >
      <video
        ref={video}
        src={clip.src}
        poster={clip.poster}
        muted
        loop
        playsInline
        preload="metadata"
        className={cn(
          "pointer-events-none",
          landscape ? "mx-auto h-full w-auto" : "w-full"
        )}
      />
      <motion.span
        style={{ opacity: saveHint }}
        className="absolute left-[8%] top-[30%] -rotate-12 rounded-lg border-2 border-[#22C55E] px-3 py-1 text-xl font-bold text-[#22C55E]"
      >
        Save
      </motion.span>
      <motion.span
        style={{ opacity: removeHint }}
        className="absolute right-[8%] top-[30%] rotate-12 rounded-lg border-2 border-[#EF4444] px-3 py-1 text-xl font-bold text-[#EF4444]"
      >
        Remove
      </motion.span>
      <motion.span
        style={{ opacity: favoriteHint }}
        className="absolute inset-x-0 bottom-[30%] mx-auto w-fit rounded-lg border-2 border-primary-light px-3 py-1 text-xl font-bold text-primary-light"
      >
        Favorite
      </motion.span>
    </motion.div>
  );
}

export default function SwipeDemo() {
  const [decisions, setDecisions] = useState<Action[]>([]);
  const [lastAction, setLastAction] = useState<Action>("save");
  const [inView, setInView] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const section = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const index = decisions.length;
  const done = index >= demoClips.length;
  const count = (a: Action) => decisions.filter((d) => d === a).length;

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const decide = (action: Action) => {
    if (done) return;
    setLastAction(action);
    setDecisions((prev) => [...prev, action]);
  };
  const undo = () => setDecisions((prev) => prev.slice(0, -1));

  const round =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-black/40 text-white transition-colors disabled:cursor-default disabled:opacity-30";

  return (
    <section id="swipe" className="overflow-hidden bg-background py-20 md:py-28">
      <Container>
        <div className="grid items-center gap-12 md:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div ref={section} className="flex flex-col items-center gap-5 max-md:order-2">
            {/* The app plays rallies either way up; turning the phone fills the screen. */}
            <motion.div
              key={landscape ? "landscape" : "portrait"}
              initial={
                reduceMotion
                  ? false
                  : { rotate: landscape ? -90 : 90, scale: 0.6, opacity: 0 }
              }
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className={landscape ? "w-full max-w-[560px]" : "w-[min(72vw,320px)]"}
            >
            <Phone landscape={landscape}>
              <div className="absolute inset-0 bg-black">
                {done ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-white">
                    <p className="display-sm text-3xl">Review complete</p>
                    <p className="text-sm text-white/70" aria-live="polite">
                      {count("save") + count("favorite")} saved, {count("remove")} removed,{" "}
                      {count("favorite")} favorited
                    </p>
                    <button
                      type="button"
                      onClick={() => setDecisions([])}
                      className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary-dark px-5 py-3 text-sm font-semibold"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Sort them again
                    </button>
                  </div>
                ) : (
                  <AnimatePresence custom={lastAction} initial={false}>
                    <RallyCard
                      key={index}
                      clip={demoClips[index]}
                      playing={inView && !reduceMotion}
                      landscape={landscape}
                      onDecide={decide}
                    />
                  </AnimatePresence>
                )}

                {/* Chrome laid out like the app's rally viewer */}
                {!done && (
                  <>
                    <p
                      className={cn(
                        "timecode pointer-events-none absolute rounded-full border border-white/25 bg-black/50 px-3 py-1.5 text-sm text-white",
                        landscape ? "left-[9%] top-[6%]" : "left-[6%] top-[5.5%]"
                      )}
                      aria-live="polite"
                    >
                      <span className="sr-only">Rally </span>
                      {index + 1}/{demoClips.length}
                    </p>
                    <div
                      className={cn(
                        "absolute inset-x-0 flex items-center justify-center gap-3",
                        landscape ? "bottom-[5%]" : "bottom-[7%]"
                      )}
                    >
                      <button type="button" onClick={() => decide("remove")} aria-label="Remove rally" className={round}>
                        <X className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={undo}
                        disabled={index === 0}
                        aria-label="Undo"
                        className={cn(round, "border-white/40")}
                      >
                        <Undo2 className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => decide("favorite")} aria-label="Favorite rally" className={round}>
                        <Star className="h-5 w-5" />
                      </button>
                      <button type="button" onClick={() => decide("save")} aria-label="Save rally" className={round}>
                        <Heart className="h-5 w-5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </Phone>
            </motion.div>
            <button
              type="button"
              onClick={() => setLandscape((v) => !v)}
              aria-pressed={landscape}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-semibold"
            >
              <Smartphone
                className={cn("h-4 w-4 transition-transform duration-300", !landscape && "rotate-90")}
                aria-hidden="true"
              />
              {landscape ? swipe.rotateToPortrait : swipe.rotateToLandscape}
            </button>
          </div>

          <div>
            <h2 className="display text-5xl sm:text-6xl lg:text-7xl">{swipe.headline}</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-foreground-muted">
              {swipe.body}
            </p>

            <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-3 font-semibold">
              <li className="flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                {swipe.gestures[0].label}
              </li>
              <li className="flex items-center gap-2">
                <ArrowLeft className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                {swipe.gestures[1].label}
              </li>
              <li className="flex items-center gap-2">
                <ArrowUp className="h-5 w-5 text-primary-dark" aria-hidden="true" />
                {swipe.gestures[2].label}
              </li>
            </ul>

            <ol className="mt-8 max-w-lg border-t border-border">
              {demoClips.map((clip, i) => {
                const decided = decisions[i];
                return (
                  <li
                    key={clip.src}
                    className={cn(
                      "flex items-center gap-4 border-b border-border py-3",
                      i === index ? "text-foreground" : "text-foreground-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        i === index ? "bg-primary-dark" : "bg-border"
                      )}
                      aria-hidden="true"
                    />
                    <span className="font-semibold">Rally {i + 1}</span>
                    <span className="timecode text-sm">
                      {formatClock(clip.start)} to {formatClock(clip.end)}
                    </span>
                    <span
                      className={cn(
                        "ml-auto text-sm font-semibold",
                        decided && status[decided].className
                      )}
                    >
                      {decided ? status[decided].label : i === index ? "Up now" : ""}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 max-w-lg text-sm text-foreground-muted">{swipe.note}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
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

/** Where a decided card flies to, and how fast. */
type Throw = { x: number; y: number; rotate: number; duration: number };

/**
 * Carry the card off screen in the direction it was sent. A flick keeps its
 * own speed; a button press gets a steady default.
 */
function throwFor(action: Action, landscape: boolean, speed = 0, travelled = 0): Throw {
  const far = landscape ? { x: 760, y: 420 } : { x: 460, y: 760 };
  const distance = action === "favorite" ? far.y : far.x;
  const duration = speed
    ? Math.min(0.38, Math.max(0.16, (distance - travelled) / Math.max(speed, 900)))
    : 0.34;
  if (action === "favorite") return { x: 0, y: -far.y, rotate: 0, duration };
  const sign = action === "save" ? 1 : -1;
  return { x: sign * far.x, y: 0, rotate: sign * 14, duration };
}

const status: Record<Action, { label: string; className: string }> = {
  save: { label: "Saved", className: "text-[#15803D]" },
  remove: { label: "Removed", className: "text-[#DC2626]" },
  favorite: { label: "Favorite", className: "text-primary-dark" },
};

/**
 * One rally in the deck. The top card is dragged and thrown; the card under it
 * is already mounted with its video loaded, so it is simply uncovered.
 */
function RallyCard({
  clip,
  isTop,
  playing,
  landscape,
  depth,
  onDecide,
}: {
  clip: Clip;
  isTop: boolean;
  playing: boolean;
  landscape: boolean;
  depth: number;
  onDecide: (action: Action, speed?: number, travelled?: number) => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const saveHint = useTransform(x, [30, 110], [0, 1]);
  const removeHint = useTransform(x, [-110, -30], [1, 0]);
  const favoriteHint = useTransform(y, [-110, -30], [1, 0]);
  const video = useRef<HTMLVideoElement>(null);
  // A card that arrives already on top (after Undo) eases in; one that was
  // waiting underneath is just revealed.
  const [enteredOnTop] = useState(isTop);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing) el.play().catch(() => {});
    else el.pause();
  }, [playing]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    const upward = offset.y < -90 && Math.abs(offset.y) > Math.abs(offset.x);
    if (upward) onDecide("favorite", Math.abs(velocity.y), Math.abs(offset.y));
    else if (offset.x > 90 || velocity.x > 500) onDecide("save", Math.abs(velocity.x), Math.abs(offset.x));
    else if (offset.x < -90 || velocity.x < -500) onDecide("remove", Math.abs(velocity.x), Math.abs(offset.x));
    else {
      // Not far or fast enough: settle back where it started.
      const spring = { type: "spring" as const, stiffness: 520, damping: 38 };
      animate(x, 0, spring);
      animate(y, 0, spring);
    }
  };

  return (
    <motion.div
      drag={isTop}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      style={{ x, y, rotate, zIndex: depth }}
      initial={enteredOnTop ? { scale: 0.94, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      exit="exit"
      variants={{
        exit: (thrown: Throw) => ({
          x: thrown.x,
          y: thrown.y,
          rotate: thrown.rotate,
          transition: { duration: thrown.duration, ease: "easeOut" },
        }),
      }}
      className={cn(
        "absolute inset-0 flex touch-none items-center bg-black",
        isTop && "cursor-grab active:cursor-grabbing"
      )}
      aria-hidden={!isTop}
    >
      <video
        ref={video}
        src={clip.src}
        poster={clip.poster}
        muted
        loop
        playsInline
        preload="auto"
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
  const [lastThrow, setLastThrow] = useState<Throw>(() => throwFor("save", false));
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

  const decide = (action: Action, speed?: number, travelled?: number) => {
    if (done) return;
    setLastThrow(throwFor(action, landscape, speed, travelled));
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
                {done && (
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
                )}
                {/* The current rally plus the one under it, so a swipe uncovers the next. */}
                <AnimatePresence custom={lastThrow} initial={false}>
                  {demoClips.slice(index, index + 2).map((clip, offset) => {
                    const i = index + offset;
                    return (
                      <RallyCard
                        key={i}
                        clip={clip}
                        isTop={offset === 0}
                        playing={offset === 0 && inView && !reduceMotion}
                        landscape={landscape}
                        depth={demoClips.length - i}
                        onDecide={decide}
                      />
                    );
                  })}
                </AnimatePresence>

                {/* Chrome laid out like the app's rally viewer */}
                {!done && (
                  <>
                    <p
                      className={cn(
                        "timecode pointer-events-none absolute z-10 rounded-full border border-white/25 bg-black/50 px-3 py-1.5 text-sm text-white",
                        landscape ? "left-[9%] top-[6%]" : "left-[6%] top-[5.5%]"
                      )}
                      aria-live="polite"
                    >
                      <span className="sr-only">Rally </span>
                      {index + 1}/{demoClips.length}
                    </p>
                    <div
                      className={cn(
                        "absolute inset-x-0 z-10 flex items-center justify-center gap-3",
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

"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Phone from "@/components/device/Phone";
import { demoGame, formatClock } from "@/lib/demo";
import { story } from "@/lib/content";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Segment = { kind: "rally" | "dead"; start: number; end: number; index: number };

/** Split the full recording into alternating dead-time and rally segments. */
function buildSegments(): Segment[] {
  const out: Segment[] = [];
  let cursor = 0;
  demoGame.rallies.forEach((r, i) => {
    if (r.start > cursor + 0.05) {
      out.push({ kind: "dead", start: cursor, end: r.start, index: i });
    }
    out.push({ kind: "rally", start: r.start, end: r.end, index: i });
    cursor = r.end;
  });
  if (cursor < demoGame.duration - 0.05) {
    out.push({ kind: "dead", start: cursor, end: demoGame.duration, index: -1 });
  }
  return out;
}

const segments = buildSegments();
const kept = demoGame.rallies.reduce((sum, r) => sum + (r.end - r.start), 0);
const cut = demoGame.duration - kept;

/** Show the slice [start, end] of the full-game filmstrip inside one segment. */
function stripStyle(start: number, end: number): React.CSSProperties {
  const len = end - start;
  const total = demoGame.duration;
  return {
    backgroundImage: `url(${demoGame.strip})`,
    backgroundSize: `${(total / len) * 100}% 100%`,
    backgroundPosition: `${total === len ? 0 : (start / (total - len)) * 100}% 0`,
  };
}

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const feedShots = demoGame.feedShots;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        el.dataset.animated = "true";
        const q = gsap.utils.selector(el);
        const captions = q("[data-caption]");
        const screens = q("[data-screen]");
        const rallies = q("[data-rally]");
        const dead = q("[data-dead]");
        const clockEl = q("[data-clock]")[0];
        const clock = { t: demoGame.duration };
        const paint = () => {
          clockEl.textContent = formatClock(clock.t);
        };

        gsap.set(captions.slice(1), { autoAlpha: 0, y: 28 });
        gsap.set(screens.slice(1), { autoAlpha: 0 });
        gsap.set(q("[data-mark], [data-hatch], [data-after], [data-playhead]"), {
          autoAlpha: 0,
        });
        gsap.set(q("[data-progress]"), { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: q("[data-stage]")[0],
            start: "top top",
            end: "+=340%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        const swap = (i: number, at: string) => {
          tl.to(captions[i - 1], { autoAlpha: 0, y: -28, duration: 0.35 }, at)
            .to(captions[i], { autoAlpha: 1, y: 0, duration: 0.35 }, `${at}+=0.2`)
            .to(screens[i], { autoAlpha: 1, duration: 0.35 }, at);
        };

        // 1. The whole game, untouched.
        tl.addLabel("film").to({}, { duration: 0.5 });

        // 2. Scan: a playhead crosses the tape and each rally lights up as it passes.
        tl.addLabel("scan");
        swap(1, "scan");
        tl.set(q("[data-playhead]"), { autoAlpha: 1 }, "scan+=0.2").fromTo(
          q("[data-playhead]"),
          { left: "0%" },
          { left: "100%", duration: 2, ease: "none" },
          "scan+=0.2"
        );
        segments.forEach((seg, i) => {
          const node = el.querySelector(`[data-seg="${i}"]`);
          if (!node) return;
          const at = `scan+=${0.2 + (2 * seg.start) / demoGame.duration}`;
          tl.to(
            node.querySelectorAll("[data-mark], [data-hatch]"),
            { autoAlpha: 1, duration: 0.12, ease: "none" },
            at
          );
        });
        tl.to(q("[data-playhead]"), { autoAlpha: 0, duration: 0.2 }, "scan+=2.3");

        // 3. Cut: dead time collapses and the clock runs down to what is left.
        tl.addLabel("cut", "scan+=2.8");
        swap(2, "cut");
        tl.to(dead, { flexGrow: 0, marginInline: 0, autoAlpha: 0, duration: 1.4 }, "cut+=0.3")
          .to(clock, { t: kept, duration: 1.4, onUpdate: paint }, "cut+=0.3")
          .to(q("[data-after]"), { autoAlpha: 1, duration: 0.3 }, "cut+=1.5");

        // 4. Swipe: the phone moves rally to rally while the tape follows along.
        tl.addLabel("swipe", "cut+=2.3");
        swap(3, "swipe");
        tl.to(rallies, { opacity: 0.35, duration: 0.3 }, "swipe").to(
          rallies[0],
          { opacity: 1, duration: 0.3 },
          "swipe"
        );
        // Cards sit in a stack; the top one is thrown right, as in the app.
        const cards = q("[data-card]").reverse();
        for (let i = 1; i < cards.length; i++) {
          const at = `swipe+=${0.3 + i * 0.75}`;
          tl.to(cards[i - 1], { xPercent: 130, rotation: 9, duration: 0.45, ease: "power2.in" }, at)
            .to(rallies[i - 1], { opacity: 0.35, duration: 0.3 }, at)
            .to(rallies[i], { opacity: 1, duration: 0.3 }, at);
        }
        tl.to({}, { duration: 0.5 });

        // Thin progress bar across the whole story.
        tl.to(q("[data-progress]"), { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

        return () => {
          delete el.dataset.animated;
        };
      });
    },
    { scope: root }
  );

  return (
    <section
      id="how-it-works"
      ref={root}
      className="group bg-ink text-on-ink"
      aria-label="How BumpSetCut works"
    >
      <div
        data-stage
        className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pb-5 pt-20 sm:px-6 lg:px-8 group-data-[animated=true]:h-svh"
      >
        <div className="grid min-h-0 flex-1 gap-5 max-md:grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10">
          {/* Captions: stacked list by default, cross-faded in place when animated */}
          <ol className="relative space-y-8 group-data-[animated=true]:min-h-[10.5rem] group-data-[animated=true]:space-y-0 md:group-data-[animated=true]:min-h-[20rem]">
            {story.beats.map((beat) => (
              <li
                key={beat.title}
                data-caption
                className="group-data-[animated=true]:absolute group-data-[animated=true]:inset-0 group-data-[animated=true]:flex group-data-[animated=true]:flex-col group-data-[animated=true]:justify-center"
              >
                <h3 className="display text-[2.6rem] sm:text-6xl lg:text-7xl">{beat.title}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-on-ink-muted sm:text-lg md:mt-5">
                  {beat.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="flex min-h-0 justify-center max-md:h-[30rem] max-md:group-data-[animated=true]:h-full md:h-[min(68svh,640px)]">
            <Phone className="h-full" label="BumpSetCut running on an iPhone">
              {demoGame.screens.map((src) => (
                <Image
                  key={src}
                  data-screen
                  src={src}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 60vw, 320px"
                  className="object-cover"
                  loading="eager"
                />
              ))}
              {/* Rally stack: first rally on top, each one swiped away to the right */}
              <div data-screen className="absolute inset-0 overflow-hidden bg-black">
                {[...feedShots].reverse().map((src) => (
                  <div key={src} data-card className="absolute inset-0">
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 60vw, 320px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </Phone>
          </div>
        </div>

        {/* The game tape */}
        <div>
          <div className="mb-2 flex items-end justify-between gap-4">
            <p className="flex items-baseline gap-3">
              <span data-clock className="timecode text-3xl sm:text-4xl">
                {formatClock(demoGame.duration)}
              </span>
              <span className="text-sm text-on-ink-muted">{demoGame.title}</span>
            </p>
            <p data-after className="text-right text-sm sm:text-base">
              <span className="font-semibold text-accent">
                {demoGame.rallies.length} rallies kept
              </span>
              <span className="ml-3 font-semibold text-warm">
                {formatClock(cut)} cut
              </span>
            </p>
          </div>

          <div className="relative">
            <div className="flex h-14 w-full overflow-hidden rounded-lg sm:h-20">
              {segments.map((seg, i) => (
                <div
                  key={i}
                  data-seg={i}
                  {...(seg.kind === "rally" ? { "data-rally": "" } : { "data-dead": "" })}
                  className="relative mx-px min-w-0 overflow-hidden bg-cover"
                  style={{
                    flex: `${seg.end - seg.start} 1 0%`,
                    ...stripStyle(seg.start, seg.end),
                  }}
                >
                  {seg.kind === "rally" ? (
                    <div
                      data-mark
                      className="absolute inset-0 rounded-[3px] ring-2 ring-inset ring-accent"
                    >
                      <span className="timecode absolute left-1 top-0.5 text-[11px] text-white drop-shadow sm:text-xs">
                        {seg.index + 1}
                      </span>
                    </div>
                  ) : (
                    <div data-hatch className="tape-dead absolute inset-0 opacity-90" />
                  )}
                </div>
              ))}
            </div>
            <div
              data-playhead
              className="pointer-events-none absolute -bottom-1 -top-1 w-0.5 bg-white shadow-[0_0_12px_2px_rgba(255,255,255,0.7)]"
              aria-hidden="true"
            />
          </div>

          <div className="mt-3 hidden h-0.5 overflow-hidden rounded-full bg-white/10 group-data-[animated=true]:block">
            <div data-progress className="h-full w-full bg-white/60" />
          </div>
        </div>
      </div>
    </section>
  );
}

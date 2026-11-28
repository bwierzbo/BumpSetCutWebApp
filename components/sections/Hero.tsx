"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import Phone from "@/components/device/Phone";
import { hero, siteConfig } from "@/lib/content";
import { demoGame } from "@/lib/demo";

gsap.registerPlugin(useGSAP);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // People who ask for less motion get the still frame instead of the loop.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.current?.pause();
    }
  }, []);

  // The one page-load moment: headline lines rise, then the phone settles in.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-line]", { yPercent: 110, duration: 0.9, stagger: 0.12 })
          .from("[data-fade]", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, "-=0.5")
          .from("[data-phone]", { autoAlpha: 0, y: 60, duration: 1 }, 0.15);
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink text-on-ink">
      {/* A real frame from the demo game, pushed far back */}
      <Image
        src={demoGame.backdrop}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink" />

      <Container className="relative pt-28 md:pt-36">
        <div className="grid items-end gap-10 md:grid-cols-[1.7fr_1fr] md:gap-8">
          <div className="pb-4 md:pb-28">
            <h1 className="display text-[clamp(3.1rem,6.1vw,5.9rem)]">
              {hero.headline.map((line) => (
                <span key={line} className="block overflow-hidden pb-[0.08em]">
                  <span data-line className="block text-balance">
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <p
              data-fade
              className="mt-6 max-w-xl text-lg leading-relaxed text-on-ink-muted md:text-xl"
            >
              {hero.body}
            </p>
            <div data-fade className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                href={siteConfig.appStoreUrl}
                comingSoon={siteConfig.appStoreComingSoon}
                              >
                Download on the App Store
              </Button>
              <Button
                variant="outline"
                size="lg"
                href="#how-it-works"
                className="border-white/40 text-white hover:border-white hover:bg-white hover:text-ink"
              >
                See how it works
              </Button>
            </div>
          </div>

          {/* The phone runs a real screen recording and is cropped by the fold */}
          <div data-phone className="flex justify-center md:justify-end">
            <Phone
              className="-mb-[38%] w-[min(72vw,330px)] md:-mb-[10%] md:w-[330px]"
              label={hero.videoLabel}
            >
              <video
                ref={video}
                src={demoGame.heroVideo}
                poster={demoGame.heroPoster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </Phone>
          </div>
        </div>
      </Container>
    </section>
  );
}

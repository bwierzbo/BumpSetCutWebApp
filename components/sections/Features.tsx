"use client";

import { useState } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
import Phone from "@/components/device/Phone";
import { cn } from "@/lib/utils";
import { afterCut } from "@/lib/content";

/** Pick a line, see that screen. The screenshots are real captures of the app. */
export default function Features() {
  const [active, setActive] = useState(0);

  return (
    <section id="features" className="bg-white py-20 md:py-28">
      <Container>
        <h2 className="display max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
          {afterCut.headline}
        </h2>

        <div className="mt-12 grid items-start gap-10 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <ul className="border-t border-border">
            {afterCut.items.map((item, i) => {
              const on = i === active;
              return (
                <li key={item.title} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    aria-pressed={on}
                    className="group/row flex w-full cursor-pointer items-start gap-5 py-6 text-left"
                  >
                    <span
                      className={cn(
                        "mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full transition-colors",
                        on ? "bg-primary-dark" : "bg-border"
                      )}
                      aria-hidden="true"
                    />
                    <span>
                      <span
                        className={cn(
                          "display-sm block text-3xl transition-colors sm:text-4xl",
                          on ? "text-foreground" : "text-foreground/45 group-hover/row:text-foreground"
                        )}
                      >
                        {item.title}
                      </span>
                      <span
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-300",
                          on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <span className="overflow-hidden">
                          <span className="block max-w-md pt-2 leading-relaxed text-foreground-muted">
                            {item.body}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex justify-center max-md:order-first md:sticky md:top-24">
            <Phone className="w-[min(56vw,300px)]" label={afterCut.items[active].alt}>
              {afterCut.items.map((item, i) => (
                <Image
                  key={item.image}
                  src={item.image}
                  alt=""
                  fill
                  sizes="300px"
                  className={cn(
                    "object-cover transition-opacity duration-300",
                    i === active ? "opacity-100" : "opacity-0"
                  )}
                />
              ))}
            </Phone>
          </div>
        </div>
      </Container>
    </section>
  );
}

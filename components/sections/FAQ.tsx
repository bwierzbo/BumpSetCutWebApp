"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import Section from "@/components/ui/Section";
import Container from "@/components/ui/Container";
import { faqItems } from "@/lib/content";

const displayedFaqs = faqItems.slice(0, 8);

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section id="faq" className="bg-white">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 className="display text-5xl sm:text-6xl">Questions</h2>
            <p className="mt-4 max-w-sm text-foreground-muted">
              The short answers. The{" "}
              <Link href="/faq" className="font-semibold text-primary-dark underline underline-offset-4">
                full FAQ
              </Link>{" "}
              covers billing, privacy and troubleshooting.
            </p>
          </div>

          <div className="border-t border-border">
            {displayedFaqs.map((item, i) => {
              const isOpen = openIndex === i;
              return (
                <div key={item.question} className="border-b border-border">
                  <h3>
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-lg font-semibold"
                    >
                      {item.question}
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0 text-foreground-muted"
                      >
                        <Plus className="h-5 w-5" aria-hidden="true" />
                      </motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[65ch] pb-6 leading-relaxed text-foreground-muted">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}

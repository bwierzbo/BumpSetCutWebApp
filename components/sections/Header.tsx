"use client";

import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { navLinks, siteConfig } from "@/lib/content";

/**
 * `overDark`: the page opens on a dark section (the home hero), so the bar
 * starts transparent with light text. Elsewhere it is always the solid bar.
 */
export default function Header({ overDark = false }: { overDark?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const solid = scrolled || mobileOpen || !overDark;
  // Section links only resolve on the home page.
  const resolve = (href: string) =>
    href.startsWith("#") && !overDark ? `/${href}` : href;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        !solid && "bg-transparent text-white",
        solid && overDark && !mobileOpen && "bg-ink/80 text-white backdrop-blur-md",
        solid && (!overDark || mobileOpen) &&
          "bg-white/90 text-foreground shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur-md"
      )}
    >
      <Container>
        <nav className="flex h-16 items-center justify-between" aria-label="Main">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/icon.png"
              alt=""
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="display-sm text-xl">{siteConfig.name}</span>
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={resolve(link.href)}
                  className="text-sm font-medium opacity-80 transition-opacity hover:opacity-100"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden md:block">
            <Button
              variant="primary"
              size="sm"
              href={siteConfig.appStoreUrl}
              comingSoon={siteConfig.appStoreComingSoon}
            >
              Download
            </Button>
          </div>

          <button
            className="-mr-2 flex h-11 w-11 items-center justify-center md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>
      </Container>

      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 bg-white md:hidden">
          <div className="flex flex-col gap-1 px-4 pt-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={resolve(link.href)}
                onClick={() => setMobileOpen(false)}
                className="display-sm border-b border-border py-4 text-3xl text-foreground"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-6">
              <Button
                variant="primary"
                size="lg"
                href={siteConfig.appStoreUrl}
                comingSoon={siteConfig.appStoreComingSoon}
                className="w-full"
              >
                Download
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

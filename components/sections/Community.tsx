"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Heart, MapPin, MessageCircle, Send, User } from "lucide-react";
import Container from "@/components/ui/Container";
import Phone from "@/components/device/Phone";
import { cn } from "@/lib/utils";
import { community } from "@/lib/content";

const { post, profile } = community;

/** Vote first, then see results: the same rule the app's polls follow. */
function Poll() {
  const [vote, setVote] = useState<number | null>(null);
  const total = post.poll.options.reduce((n, o) => n + o.votes, 0) + (vote === null ? 0 : 1);

  return (
    <div className="rounded-[10px] border border-white/10 bg-black/55 p-3 backdrop-blur-md">
      <p className="text-[15px] font-semibold text-white">{post.poll.question}</p>
      <div className="mt-2 space-y-2">
        {post.poll.options.map((option, i) => {
          const mine = vote === i;
          const votes = option.votes + (mine ? 1 : 0);
          const pct = Math.round((votes / total) * 100);
          return (
            <button
              key={option.text}
              type="button"
              onClick={() => setVote(i)}
              aria-pressed={mine}
              className={cn(
                "relative flex min-h-11 w-full cursor-pointer items-center gap-1.5 overflow-hidden rounded-md px-3 text-left text-sm",
                vote === null
                  ? "border border-primary font-medium text-primary-light"
                  : "bg-white/5 text-white"
              )}
            >
              {vote !== null && (
                <span
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-md transition-[width] duration-500 ease-out",
                    mine ? "bg-primary/45" : "bg-primary/20"
                  )}
                  style={{ width: `${pct}%` }}
                  aria-hidden="true"
                />
              )}
              {mine && <CheckCircle2 className="relative h-3.5 w-3.5 text-primary-light" aria-hidden="true" />}
              <span className={cn("relative", mine && "font-bold")}>{option.text}</span>
              {vote !== null && (
                <span className="timecode relative ml-auto text-[13px]">{pct}%</span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-white/65" aria-live="polite">
        {total} votes, {vote === null ? "tap to vote" : "tap to change"}
      </p>
    </div>
  );
}

/** A feed post laid out like the app's highlight card. */
function PostPhone() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Phone className="w-[min(78vw,330px)]">
      <div className="absolute inset-0 flex flex-col bg-black">
        <div className="relative flex flex-1 items-center">
          <video
            ref={video}
            src={post.clip}
            poster={post.poster}
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full"
          />
          <div className="absolute right-[5%] top-1/2 flex -translate-y-1/2 flex-col gap-5 text-white" aria-hidden="true">
            <Heart className="h-6 w-6" />
            <MessageCircle className="h-6 w-6" />
            <Send className="h-6 w-6" />
          </div>
        </div>

        <div className="space-y-2.5 px-[6%] pb-[9%]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-dark text-white">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-white">{post.username}</span>
            <span className="flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[13px] font-medium text-white ring-1 ring-white/15">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Played at </span>
              {post.location}
            </span>
          </div>
          <p className="text-sm text-white/90">{post.caption}</p>
          <Poll />
        </div>
      </div>
    </Phone>
  );
}

/** The player info card from a profile, in the app's light theme. */
function PlayerCard() {
  return (
    <div className="max-w-sm rounded-2xl bg-white p-5 text-foreground">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-dark text-white">
          <User className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold">@{profile.username}</p>
          <p className="text-sm text-foreground-muted">Player Info</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {profile.playTypes.map((type) => (
          <li key={type} className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium">
            {type}
          </li>
        ))}
      </ul>
      <dl className="mt-3 divide-y divide-border">
        {profile.rows.map((row) => (
          <div key={row.label} className="flex justify-between py-2 text-sm">
            <dt className="text-foreground-muted">{row.label}</dt>
            <dd className="font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm font-medium text-primary-dark">{profile.instagram}</p>
    </div>
  );
}

/** The social side of the app: polls, places, profiles, feeds and messages. */
export default function Community() {
  return (
    <section id="community" className="overflow-hidden bg-ink py-20 text-on-ink md:py-28">
      <Container>
        <h2 className="display max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{community.headline}</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-on-ink-muted">{community.body}</p>

        <div className="mt-12 grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-16 lg:gap-24">
          <div className="flex flex-col items-center gap-3">
            <PostPhone />
            <p className="max-w-[18rem] text-center text-xs text-on-ink-muted">{community.sampleNote}</p>
          </div>

          <div className="space-y-9">
            {community.highlights.map((item, i) => (
              <div key={item.title}>
                <h3 className="display-sm text-3xl sm:text-4xl">{item.title}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-on-ink-muted">{item.body}</p>
                {i === community.highlights.length - 1 && (
                  <div className="mt-5">
                    <PlayerCard />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <dl className="mt-16 grid gap-x-10 gap-y-8 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {community.more.map((item) => (
            <div key={item.title}>
              <dt className="display-sm text-2xl">{item.title}</dt>
              <dd className="mt-2 leading-relaxed text-on-ink-muted">{item.body}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

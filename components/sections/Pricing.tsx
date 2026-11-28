import { Check } from "lucide-react";
import Section from "@/components/ui/Section";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { pricing, siteConfig } from "@/lib/content";

type Plan = (typeof pricing)["free"] | (typeof pricing)["pro"];

function PlanColumn({ plan }: { plan: Plan }) {
  const pro = plan.highlighted;
  return (
    <div
      className={cn(
        "flex flex-col rounded-3xl p-7 sm:p-9",
        pro ? "bg-ink text-on-ink" : "border border-border bg-white"
      )}
    >
      <h3 className="display-sm text-2xl">{plan.name}</h3>
      <p className={cn("mt-1 text-sm", pro ? "text-on-ink-muted" : "text-foreground-muted")}>
        {plan.tagline}
      </p>

      <p className="mt-7 flex items-baseline gap-1">
        <span className="display timecode text-6xl">{plan.price}</span>
        {plan.period && (
          <span className={pro ? "text-on-ink-muted" : "text-foreground-muted"}>
            {plan.period}
          </span>
        )}
      </p>

      <ul className="mb-9 mt-7 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-[15px]">
            <Check
              className={cn("mt-0.5 h-5 w-5 shrink-0", pro ? "text-accent" : "text-accent-dark")}
              aria-hidden="true"
            />
            {feature}
          </li>
        ))}
      </ul>

      <Button
        variant={pro ? "primary" : "outline"}
        size="lg"
        href={siteConfig.appStoreUrl}
        comingSoon={siteConfig.appStoreComingSoon}
        className="w-full"
      >
        {plan.cta}
      </Button>
      {pro && (
        <p className="mt-3 text-center text-xs text-on-ink-muted">
          Cancel anytime in your App Store settings.
        </p>
      )}
    </div>
  );
}

export default function Pricing() {
  return (
    <Section id="pricing">
      <Container>
        <h2 className="display max-w-2xl text-5xl sm:text-6xl">
          Free to start. Pro when you film every week.
        </h2>
        <div className="mt-12 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
          <PlanColumn plan={pricing.free} />
          <PlanColumn plan={pricing.pro} />
        </div>
      </Container>
    </Section>
  );
}

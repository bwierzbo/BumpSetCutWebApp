import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { closing, siteConfig } from "@/lib/content";

export default function CTA() {
  return (
    <section className="bg-primary-dark py-20 text-white md:py-28">
      <Container>
        <h2 className="display max-w-4xl text-6xl sm:text-7xl lg:text-8xl">
          {closing.headline}
        </h2>
        <p className="mt-6 max-w-xl text-lg text-white/85">{closing.body}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button
            variant="light"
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
            className="border-white/70 text-white hover:bg-white hover:text-primary-dark"
          >
            See how it works
          </Button>
        </div>
      </Container>
    </section>
  );
}

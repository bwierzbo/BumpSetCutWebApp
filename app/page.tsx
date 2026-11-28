import Header from "@/components/sections/Header";
import Hero from "@/components/sections/Hero";
import Story from "@/components/sections/Story";
import SwipeDemo from "@/components/sections/SwipeDemo";
import Features from "@/components/sections/Features";
import Community from "@/components/sections/Community";
import Pricing from "@/components/sections/Pricing";
import FAQ from "@/components/sections/FAQ";
import CTA from "@/components/sections/CTA";
import Footer from "@/components/sections/Footer";
import SmoothScroll from "@/components/motion/SmoothScroll";

export default function Home() {
  return (
    <main>
      <SmoothScroll />
      <Header overDark />
      <Hero />
      <Story />
      <SwipeDemo />
      <Features />
      <Community />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}

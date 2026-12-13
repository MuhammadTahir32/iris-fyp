import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect } from "react";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { initSmoothScroll } from "./lib/scroll";
import { Hero } from "./sections/Hero";
import { AndroidApp } from "./sections/AndroidApp";
import { Contact } from "./sections/Contact";
import { Features } from "./sections/Features";
import { HowItWorks } from "./sections/HowItWorks";
import { Privacy } from "./sections/Privacy";
import { Problem } from "./sections/Problem";
import { Roadmap } from "./sections/Roadmap";
import { Team } from "./sections/Team";
import { Why } from "./sections/Why";

const loadMotionFeatures = () => import("./lib/motion-features").then((mod) => mod.default);

export default function App() {
  useEffect(() => initSmoothScroll(), []);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="button fixed top-12 left-12 z-[60] -translate-y-128 rounded-6 bg-accent px-24 py-12 text-on-accent focus:translate-y-0"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <Problem />
          <HowItWorks />
          <Features />
          <Privacy />
          <Why />
          <Roadmap />
          <Team />
          <AndroidApp />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}

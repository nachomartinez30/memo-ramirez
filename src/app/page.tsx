import { About } from "@/components/About";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { Contact } from "@/components/Contact";
import { Duel } from "@/components/Duel";
import { Gallery } from "@/components/Gallery";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { Stats } from "@/components/Stats";
import { Timeline } from "@/components/Timeline";
import { VideoShowcase } from "@/components/VideoShowcase";

export default function Home() {
  return (
    <MotionProvider>
      <Navbar />
      <BackgroundMusic />
      <main className="overflow-x-clip">
        <Hero />
        <Marquee />
        <About />
        <Stats />
        <VideoShowcase />
        <Duel />
        <Timeline />
        <Gallery />
        <Contact />
      </main>
    </MotionProvider>
  );
}

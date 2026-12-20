import { GladysIntro } from "@/components/landing/GladysIntro";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Modules } from "@/components/landing/Modules";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Footer } from "@/components/landing/Footer";
export default function Home() {
  return <>
    <GladysIntro />
    <Header />
    <main>
      <Hero />
      <Modules />
      <HowItWorks />
    </main>
    <Footer />
  </>;
}

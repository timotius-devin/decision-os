import Link from "next/link";
import { LandingHero } from "@/components/landing-hero";
import { LandingFeatures } from "@/components/landing-features";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4">
      <nav className="flex items-center justify-between py-4 border-b">
        <Link href="/" className="text-xl font-bold">Decision OS</Link>
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
          <Link href="#"><Button variant="outline" size="sm">GitHub</Button></Link>
        </div>
      </nav>

      <LandingHero />

      <section className="py-16 space-y-8">
        <h2 className="text-3xl font-bold text-center">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center space-y-3">
            <div className="text-4xl">1</div>
            <h3 className="text-xl font-semibold">Describe Your Decision</h3>
            <p className="text-muted-foreground">Fill in context, goals, and constraints</p>
          </div>
          <div className="text-center space-y-3">
            <div className="text-4xl">2</div>
            <h3 className="text-xl font-semibold">AI Analysis</h3>
            <p className="text-muted-foreground">Six specialised agents analyse from every angle</p>
          </div>
          <div className="text-center space-y-3">
            <div className="text-4xl">3</div>
            <h3 className="text-xl font-semibold">Get Your Memo</h3>
            <p className="text-muted-foreground">Receive a structured decision memo with recommendation</p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <LandingFeatures />
      </section>

      <footer className="py-8 border-t text-center">
        <p className="text-sm text-muted-foreground">Decision OS — Make better decisions under uncertainty</p>
      </footer>
    </div>
  );
}

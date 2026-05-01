import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingHero() {
  return (
    <div className="text-center py-24 space-y-6">
      <h1 className="text-5xl font-bold tracking-tight">
        Decision OS
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        Make better decisions under uncertainty with AI-powered analysis
      </p>
      <div className="flex items-center justify-center gap-4">
        <Link href="/dashboard">
          <Button size="lg">Get Started</Button>
        </Link>
        <Link href="/api/decisions/demo">
          <Button variant="outline" size="lg">View Demo</Button>
        </Link>
      </div>
    </div>
  );
}

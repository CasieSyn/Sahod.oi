"use client";

import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardMockup } from "./dashboard-mockup";
import { HERO_CONTENT } from "../constants/content";

export function HeroSection() {
  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.querySelector("#how-it-works");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
      {/* Background atmosphere */}
      <div
        className="absolute inset-0 opacity-40 dark:opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Floating gradient orbs */}
      <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/10 dark:bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-warning/5 dark:bg-warning/3 blur-[80px] pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left column — text */}
          <div className="space-y-6">
            <Badge
              className="animate-fade-up bg-primary/10 text-primary border-primary/20 font-display tracking-widest text-xs px-3 py-1"
            >
              {HERO_CONTENT.badge}
            </Badge>

            <h1
              className="animate-fade-up font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]"
              style={{ animationDelay: "100ms" }}
            >
              {HERO_CONTENT.headline.line1}
              <br />
              <span className="text-primary">
                {HERO_CONTENT.headline.line2}
              </span>
              <span className="font-serif italic text-primary">
                {HERO_CONTENT.headline.accent}
              </span>
            </h1>

            <p
              className="animate-fade-up text-lg text-muted-foreground max-w-lg leading-relaxed"
              style={{ animationDelay: "200ms" }}
            >
              {HERO_CONTENT.subtitle}
            </p>

            <div
              className="animate-fade-up flex flex-col sm:flex-row gap-3"
              style={{ animationDelay: "300ms" }}
            >
              <Button size="xl" className="rounded-full gap-2" asChild>
                <Link href="/signup">
                  {HERO_CONTENT.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="outline-primary"
                size="xl"
                className="rounded-full"
                asChild
              >
                <a href="#how-it-works" onClick={handleScrollTo}>
                  {HERO_CONTENT.ctaSecondary}
                </a>
              </Button>
            </div>

            <div
              className="animate-fade-up flex items-center gap-2 text-sm text-muted-foreground"
              style={{ animationDelay: "400ms" }}
            >
              <Shield className="h-4 w-4 text-primary" />
              {HERO_CONTENT.trustLine}
            </div>
          </div>

          {/* Right column — dashboard mockup */}
          <div className="relative lg:-mr-8 xl:-mr-16">
            {/* Emerald glow behind mockup */}
            <div className="absolute inset-4 bg-primary/10 dark:bg-primary/5 blur-3xl rounded-3xl" />
            <div
              className="relative animate-slide-in-right"
              style={{ animationDelay: "500ms" }}
            >
              <DashboardMockup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

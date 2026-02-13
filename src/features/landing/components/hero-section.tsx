"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Shield, Calculator, TrendingUp, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardMockup } from "./dashboard-mockup";
import { FloatingBadge } from "./floating-badge";
import { HERO_CONTENT } from "../constants/content";

function WordReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block opacity-0"
          aria-hidden="true"
          style={{
            animation: "wordReveal 0.5s ease-out forwards",
            animationDelay: `${delay + i * 80}ms`,
          }}
        >
          {word}
          {i < words.length - 1 && "\u00A0"}
        </span>
      ))}
    </span>
  );
}

export function HeroSection() {
  const scrollRef = useRef(0);
  const rafRef = useRef(0);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);

  const updateParallax = useCallback(() => {
    const y = scrollRef.current;
    if (orb1Ref.current) orb1Ref.current.style.transform = `translateY(${y * 0.15}px)`;
    if (orb2Ref.current) orb2Ref.current.style.transform = `translateY(${y * -0.1}px)`;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = window.scrollY;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateParallax);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [updateParallax]);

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

      {/* Floating gradient orbs with parallax — direct DOM mutation, no re-render */}
      <div
        ref={orb1Ref}
        className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-primary/10 dark:bg-primary/5 blur-[100px] pointer-events-none"
      />
      <div
        ref={orb2Ref}
        className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-warning/5 dark:bg-warning/3 blur-[80px] pointer-events-none"
      />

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
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]"
              aria-label={`${HERO_CONTENT.headline.line1} ${HERO_CONTENT.headline.line2}${HERO_CONTENT.headline.accent}`}
            >
              <WordReveal text={HERO_CONTENT.headline.line1} delay={200} />
              <br />
              <span className="text-primary">
                <WordReveal text={HERO_CONTENT.headline.line2} delay={500} />
              </span>
              <span
                className="font-serif italic text-primary inline-block opacity-0"
                aria-hidden="true"
                style={{
                  animation: "wordReveal 0.6s ease-out forwards",
                  animationDelay: "700ms",
                }}
              >
                {HERO_CONTENT.headline.accent}
              </span>
            </h1>

            <p
              className="animate-fade-up text-lg text-muted-foreground max-w-lg leading-relaxed"
              style={{ animationDelay: "400ms" }}
            >
              {HERO_CONTENT.subtitle}
            </p>

            <div
              className="animate-fade-up flex flex-col sm:flex-row gap-3"
              style={{ animationDelay: "550ms" }}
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
              style={{ animationDelay: "650ms" }}
            >
              <Shield className="h-4 w-4 text-primary" />
              {HERO_CONTENT.trustLine}
            </div>
          </div>

          {/* Right column — dashboard mockup with floating badges */}
          <div className="relative lg:-mr-8 xl:-mr-16">
            {/* Emerald glow behind mockup */}
            <div className="absolute inset-4 bg-primary/10 dark:bg-primary/5 blur-3xl rounded-3xl" />
            <div
              className="relative animate-slide-in-right"
              style={{ animationDelay: "500ms" }}
            >
              <DashboardMockup />

              {/* Floating badges */}
              <FloatingBadge
                icon={Calculator}
                label="SSS:"
                value="Auto-computed"
                className="hidden lg:flex -top-3 -left-8 z-10"
                delay={1200}
              />
              <FloatingBadge
                icon={TrendingUp}
                label="Savings"
                value="+5.2%"
                className="hidden lg:flex -bottom-2 -left-6 z-10"
                delay={1500}
              />
              <FloatingBadge
                icon={Bell}
                label="Pay date tomorrow"
                className="hidden lg:flex top-1/3 -right-6 z-10"
                delay={1800}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

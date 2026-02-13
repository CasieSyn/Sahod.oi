"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { PRICING } from "../constants/content";

export function PricingSection() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="pricing" ref={ref} className="py-20 lg:py-28 bg-secondary">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div
          className="text-center mb-16 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-display tracking-widest text-xs">
            Pricing
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Simple Pricing.{" "}
            <span className="text-primary">Free Forever.</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            No tiered pricing, no feature gates. Every feature is available to
            every user, always.
          </p>
        </div>

        {/* Pricing card with shine effect */}
        <div
          className="max-w-md mx-auto transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
            transitionDelay: "150ms",
          }}
        >
          <div className="card-shine gradient-border bg-card rounded-xl p-8 relative">
            {/* Corner glow */}
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/5 blur-3xl rounded-full pointer-events-none" />

            <div className="relative">
              {/* Plan header */}
              <div className="text-center mb-8">
                <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">
                  {PRICING.plan}
                </Badge>
                <div className="flex items-baseline justify-center gap-1 mt-4">
                  <span className="font-display text-5xl font-bold text-foreground">
                    {PRICING.price}
                  </span>
                  <span className="text-muted-foreground text-lg">
                    /forever
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mt-2 max-w-xs mx-auto">
                  {PRICING.description}
                </p>
              </div>

              {/* Feature list with staggered checks */}
              <ul className="space-y-3 mb-8">
                {PRICING.features.map((feature, i) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? "translateX(0)" : "translateX(-8px)",
                      transition: `all 0.4s ease-out ${i * 50 + 300}ms`,
                    }}
                  >
                    <span
                      className="inline-flex w-4 h-4 items-center justify-center shrink-0"
                      style={{
                        animation: isVisible ? `checkBounce 0.4s ease-out ${i * 50 + 400}ms both` : "none",
                      }}
                    >
                      <Check className="h-4 w-4 text-primary" />
                    </span>
                    <span className="text-foreground text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                size="xl"
                className="w-full rounded-full gap-2"
                asChild
              >
                <Link href="/signup">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

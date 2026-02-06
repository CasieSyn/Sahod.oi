"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { FEATURES } from "../constants/content";

export function FeaturesSection() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="features" ref={ref} className="py-20 lg:py-28 bg-background">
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
            Features
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Everything You Need to
            <br />
            <span className="text-primary">Manage Your Sahod</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Built specifically for Filipino employees who want to understand
            where their money goes — and make it grow.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "bg-card border border-border rounded-xl p-8 transition-all duration-300",
                  "hover:border-primary/30 hover:shadow-lg hover:-translate-y-1",
                  // middle card spans full on md when 3 cards
                  i === 2 && "md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto lg:max-w-none"
                )}
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(24px)",
                  transitionDelay: `${(i + 1) * 100}ms`,
                  transitionDuration: "700ms",
                }}
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mt-6">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground mt-3 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

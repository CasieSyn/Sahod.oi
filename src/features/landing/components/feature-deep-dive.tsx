"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { FEATURE_DEEP_DIVE } from "../constants/content";
import { SalaryMockup } from "./mockups/salary-mockup";
import { BudgetMockup } from "./mockups/budget-mockup";
import { InvestmentsMockup } from "./mockups/investments-mockup";

const MOCKUP_MAP = {
  salary: SalaryMockup,
  budget: BudgetMockup,
  investments: InvestmentsMockup,
} as const;

function FeaturePanel({ feature, index }: { feature: (typeof FEATURE_DEEP_DIVE)[number]; index: number }) {
  const { ref, isVisible } = useScrollReveal(0.15);
  const Icon = feature.icon;
  const Mockup = MOCKUP_MAP[feature.mockup];

  return (
    <div
      ref={ref}
      className={cn(
        "grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center py-12 lg:py-16",
        index % 2 === 1 && "lg:[&>*:first-child]:order-2"
      )}
    >
      {/* Text side */}
      <div
        className="space-y-6"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(24px)",
          transition: "all 0.7s ease-out",
        }}
      >
        <Badge className="bg-primary/10 text-primary border-primary/20 font-display tracking-widest text-xs">
          {feature.badge}
        </Badge>

        <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground leading-tight">
          {feature.title}
        </h2>

        <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
          {feature.description}
        </p>

        {/* Sub-features grid */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {feature.subFeatures.map((sub, i) => (
            <div
              key={sub.label}
              className="space-y-1"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(12px)",
                transition: `all 0.5s ease-out ${i * 100 + 300}ms`,
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="text-sm font-semibold text-foreground">{sub.label}</span>
              </div>
              <p className="text-xs text-muted-foreground pl-3.5">{sub.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mockup side */}
      <div
        className="relative"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateX(0)" : `translateX(${index % 2 === 0 ? "40px" : "-40px"})`,
          transition: "all 0.8s ease-out 200ms",
        }}
      >
        {/* Emerald glow behind mockup */}
        <div className="absolute inset-4 bg-primary/10 dark:bg-primary/5 blur-3xl rounded-3xl pointer-events-none" />
        <div className="relative max-w-md mx-auto lg:max-w-none">
          <Mockup isVisible={isVisible} />
        </div>
      </div>
    </div>
  );
}

export function FeatureDeepDive() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section id="features" className="py-20 lg:py-28 bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div
          ref={ref}
          className="text-center mb-8 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-display tracking-widest text-xs">
            Features
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Everything You Need to{" "}
            <span className="text-primary">Manage Your Sahod</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Built specifically for Filipino employees who want to understand
            where their money goes — and make it grow.
          </p>
        </div>

        {FEATURE_DEEP_DIVE.map((feature, index) => (
          <FeaturePanel key={feature.badge} feature={feature} index={index} />
        ))}
      </div>
    </section>
  );
}

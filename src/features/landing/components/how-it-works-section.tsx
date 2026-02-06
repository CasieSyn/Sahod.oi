"use client";

import { Badge } from "@/components/ui/badge";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { STEPS } from "../constants/content";

export function HowItWorksSection() {
  const { ref, isVisible } = useScrollReveal(0.1);

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="py-20 lg:py-28 bg-secondary"
    >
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
            How It Works
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Get Started in{" "}
            <span className="text-primary">Four Simple Steps</span>
          </h2>
        </div>

        {/* Desktop: horizontal timeline */}
        <div className="hidden lg:block">
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-7 left-[calc(12.5%+28px)] right-[calc(12.5%+28px)] h-0.5 bg-border">
              <div
                className="h-full bg-primary transition-all duration-1000 ease-out"
                style={{ width: isVisible ? "100%" : "0%" }}
              />
            </div>

            <div className="grid grid-cols-4 gap-8">
              {STEPS.map((step, i) => (
                <div
                  key={step.number}
                  className="flex flex-col items-center text-center transition-all duration-700"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible
                      ? "translateY(0)"
                      : "translateY(24px)",
                    transitionDelay: `${(i + 1) * 150}ms`,
                  }}
                >
                  {/* Number circle */}
                  <div className="relative z-10 w-14 h-14 rounded-full bg-primary text-primary-foreground font-display text-xl font-bold flex items-center justify-center shadow-md">
                    {step.number}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mt-4">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-2 max-w-[220px]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile: vertical timeline */}
        <div className="lg:hidden space-y-0">
          {STEPS.map((step, i) => (
            <div
              key={step.number}
              className="flex gap-4 transition-all duration-700"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(24px)",
                transitionDelay: `${(i + 1) * 150}ms`,
              }}
            >
              {/* Left: circle + line */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-display text-lg font-bold flex items-center justify-center shrink-0">
                  {step.number}
                </div>
                {i < STEPS.length - 1 && (
                  <div className="w-0.5 flex-1 bg-border my-2" />
                )}
              </div>
              {/* Right: content */}
              <div className="pb-8">
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

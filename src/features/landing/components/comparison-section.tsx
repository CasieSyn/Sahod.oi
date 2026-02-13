"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { COMPARISON } from "../constants/content";

export function ComparisonSection() {
  const { ref, isVisible } = useScrollReveal(0.1);

  const { spreadsheet, sahodio } = COMPARISON;
  const SpreadsheetIcon = spreadsheet.icon;
  const SahodIcon = sahodio.icon;

  return (
    <section ref={ref} className="py-20 lg:py-28 bg-background">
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
            Why Sahod.io
          </Badge>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
            Stop Wrestling with{" "}
            <span className="text-primary">Spreadsheets</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Most Filipino employees track their salary in Google Sheets or
            Excel. Here&apos;s why that doesn&apos;t work.
          </p>
        </div>

        {/* Comparison cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Spreadsheet card — pain points */}
          <div
            className="bg-card border border-border rounded-xl p-8 transition-all duration-700"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(24px)",
              transitionDelay: "100ms",
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <SpreadsheetIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-display text-lg font-semibold text-muted-foreground">
                {spreadsheet.label}
              </h3>
            </div>
            <ul className="space-y-4">
              {spreadsheet.painPoints.map((point, i) => {
                const Icon = point.icon;
                return (
                  <li
                    key={point.text}
                    className="flex items-start gap-3"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? "translateX(0)" : "translateX(-12px)",
                      transition: `all 0.5s ease-out ${i * 100 + 300}ms`,
                    }}
                  >
                    <Icon className="h-5 w-5 text-danger shrink-0 mt-0.5" />
                    <span className="text-muted-foreground text-sm leading-relaxed">
                      {point.text}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Sahod.io card — benefits with gradient border */}
          <div
            className={cn(
              "gradient-border rounded-xl p-8 transition-all duration-700",
              "relative bg-card"
            )}
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(24px)",
              transitionDelay: "200ms",
            }}
          >
            {/* Subtle glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/5 blur-3xl rounded-full pointer-events-none" />

            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <SahodIcon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {sahodio.label}
                </h3>
              </div>
              <ul className="space-y-4">
                {sahodio.benefits.map((benefit, i) => {
                  const Icon = benefit.icon;
                  return (
                    <li
                      key={benefit.text}
                      className="flex items-start gap-3"
                      style={{
                        opacity: isVisible ? 1 : 0,
                        transform: isVisible ? "translateX(0)" : "translateX(12px)",
                        transition: `all 0.5s ease-out ${i * 100 + 400}ms`,
                      }}
                    >
                      <span
                        className="shrink-0 mt-0.5 inline-flex w-5 h-5 items-center justify-center"
                        style={{
                          animation: isVisible ? `checkBounce 0.5s ease-out ${i * 100 + 600}ms both` : "none",
                        }}
                      >
                        <Icon className="h-5 w-5 text-primary" />
                      </span>
                      <span className="text-foreground text-sm leading-relaxed">
                        {benefit.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

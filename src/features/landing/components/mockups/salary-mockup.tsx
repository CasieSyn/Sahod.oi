"use client";

import { useCountUp } from "../../hooks/use-count-up";

interface SalaryMockupProps {
  isVisible: boolean;
}

const DEDUCTIONS = [
  { label: "SSS", centavos: 23750 },
  { label: "PhilHealth", centavos: 12500 },
  { label: "Pag-IBIG", centavos: 9353 },
];

function formatPeso(centavos: number) {
  return (centavos / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function SalaryMockup({ isVisible }: SalaryMockupProps) {
  const sss = useCountUp(23750, 1200, isVisible);
  const phil = useCountUp(12500, 1200, isVisible);
  const pagibig = useCountUp(9353, 800, isVisible);
  const net = useCountUp(3454397, 1600, isVisible);

  const animatedValues = [sss, phil, pagibig];

  return (
    <div className="rounded-xl shadow-2xl border border-border overflow-hidden">
      {/* Browser chrome */}
      <div className="bg-secondary px-4 py-2.5 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-background/60 rounded-md px-3 py-1 text-[10px] text-muted-foreground text-center">
          sahod.io/salary/new
        </div>
      </div>

      {/* App content */}
      <div className="bg-background p-4 space-y-3">
        {/* Page title */}
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">Record Salary</h3>
          <div className="text-[9px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
            Latest Cutoff
          </div>
        </div>

        {/* Salary input */}
        <div className="bg-card border border-border rounded-lg p-3">
          <label className="text-[9px] text-muted-foreground uppercase tracking-wider block mb-1.5">
            Monthly Gross Salary
          </label>
          <div className="flex items-baseline gap-1">
            <span className="text-[10px] text-muted-foreground">₱</span>
            <span className="text-lg font-bold text-foreground font-display">35,000</span>
            <span className="text-[9px] text-muted-foreground ml-auto">/ month</span>
          </div>
          <div className="mt-2 h-1 bg-primary/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{
                width: isVisible ? "100%" : "0%",
                transition: "width 1.2s ease-out",
              }}
            />
          </div>
        </div>

        {/* Deductions breakdown */}
        <div className="bg-card border border-border rounded-lg p-3">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
              Government Deductions
            </span>
            <span className="text-[9px] text-primary font-medium">Auto-computed</span>
          </div>

          <div className="space-y-2">
            {DEDUCTIONS.map((d, i) => (
              <div key={d.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-1.5 h-1.5 rounded-full bg-primary"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? "scale(1)" : "scale(0)",
                      transition: `all 0.3s ease-out ${i * 100 + 400}ms`,
                    }}
                  />
                  <span className="text-[10px] text-muted-foreground">{d.label}</span>
                </div>
                <span
                  className="text-[10px] font-semibold text-foreground tabular-nums"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transition: `opacity 0.4s ease-out ${i * 100 + 300}ms`,
                  }}
                >
                  -₱{formatPeso(animatedValues[i])}
                </span>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="my-2.5 border-t border-border" />

          {/* Total deductions */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">Total Deductions</span>
            <span className="text-[10px] font-bold text-danger">
              -₱{formatPeso(sss + phil + pagibig)}
            </span>
          </div>
        </div>

        {/* Net pay result */}
        <div
          className="bg-primary/5 border border-primary/20 rounded-lg p-3"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(8px)",
            transition: "all 0.6s ease-out 800ms",
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">
                Net Take-Home Pay
              </span>
              <span className="text-sm font-bold text-primary font-display mt-0.5 block">
                ₱{formatPeso(net)}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

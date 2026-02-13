"use client";

interface BudgetMockupProps {
  isVisible: boolean;
}

const BUDGET_ITEMS = [
  { label: "Needs", percent: 50, amount: "₱15,225", color: "bg-primary", ring: "text-primary" },
  { label: "Wants", percent: 30, amount: "₱9,135", color: "bg-warning", ring: "text-warning" },
  { label: "Savings", percent: 20, amount: "₱6,090", color: "bg-info", ring: "text-info" },
];

export function BudgetMockup({ isVisible }: BudgetMockupProps) {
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
          sahod.io/budget
        </div>
      </div>

      {/* App content */}
      <div className="bg-background p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-foreground">50/30/20 Budget</h3>
          <div className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-medium">
            Active
          </div>
        </div>

        {/* Main layout: bars + pie chart */}
        <div className="flex gap-4">
          {/* Progress bars */}
          <div className="flex-1 space-y-3">
            {BUDGET_ITEMS.map((item, i) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium text-foreground">
                    {item.label}
                    <span className="text-muted-foreground ml-1">({item.percent}%)</span>
                  </span>
                  <span className="text-[10px] font-semibold text-foreground tabular-nums">
                    {item.amount}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: isVisible ? `${item.percent}%` : "0%",
                      transition: `width 1s ease-out ${i * 200 + 300}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Conic gradient pie chart */}
          <div className="shrink-0 flex flex-col items-center justify-center">
            <div
              className="w-20 h-20 rounded-full relative"
              style={{
                background: isVisible
                  ? "conic-gradient(var(--primary) 0deg 180deg, var(--warning) 180deg 288deg, var(--info) 288deg 360deg)"
                  : "conic-gradient(var(--muted) 0deg 360deg)",
                transition: "background 1.2s ease-out 200ms",
              }}
            >
              {/* Inner circle for donut effect */}
              <div className="absolute inset-2.5 rounded-full bg-background flex items-center justify-center">
                <span className="text-[9px] font-bold text-foreground">₱30.5K</span>
              </div>
            </div>
            <span className="text-[8px] text-muted-foreground mt-1.5">Net Pay</span>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="bg-card border border-border rounded-lg p-2.5 space-y-1.5">
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider">
            Top Expenses
          </span>
          {[
            { name: "Rent", category: "Needs", amount: "₱8,000", pct: "26%" },
            { name: "Groceries", category: "Needs", amount: "₱4,500", pct: "15%" },
            { name: "Dining Out", category: "Wants", amount: "₱3,000", pct: "10%" },
          ].map((exp, i) => (
            <div
              key={exp.name}
              className="flex items-center justify-between"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateX(0)" : "translateX(-8px)",
                transition: `all 0.4s ease-out ${i * 100 + 800}ms`,
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="text-[10px] text-foreground">{exp.name}</span>
                <span className="text-[8px] text-muted-foreground bg-secondary px-1 rounded">
                  {exp.category}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-foreground tabular-nums">{exp.amount}</span>
                <span className="text-[8px] text-muted-foreground">{exp.pct}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

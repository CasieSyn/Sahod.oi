"use client";


interface InvestmentsMockupProps {
  isVisible: boolean;
}

const INVESTMENTS = [
  { name: "ACEN", type: "Stock", value: "₱15,000", change: "+12.5%", positive: true },
  { name: "BPI UITF", type: "Mutual Fund", value: "₱25,000", change: "+8.2%", positive: true },
  { name: "Bitcoin", type: "Crypto", value: "₱10,000", change: "-3.1%", positive: false },
];

export function InvestmentsMockup({ isVisible }: InvestmentsMockupProps) {
  return (
    <div className="relative">
      <div className="rounded-xl shadow-2xl border border-border overflow-hidden">
        {/* Browser chrome */}
        <div className="bg-secondary px-4 py-2.5 flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-background/60 rounded-md px-3 py-1 text-[10px] text-muted-foreground text-center">
            sahod.io/investments
          </div>
        </div>

        {/* App content */}
        <div className="bg-background p-4 space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">Portfolio Overview</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              <span className="text-[9px] text-success font-medium">Live</span>
            </div>
          </div>

          {/* Total portfolio value */}
          <div className="bg-card border border-border rounded-lg p-3">
            <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">
              Total Value
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-base font-bold text-foreground font-display">₱50,000</span>
              <span className="text-[10px] text-success font-medium">+₱4,350 (9.5%)</span>
            </div>
            {/* Mini sparkline */}
            <svg viewBox="0 0 200 40" className="w-full h-6 mt-2" preserveAspectRatio="none">
              <defs>
                <linearGradient id="investGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,30 C20,28 40,25 60,22 C80,19 100,24 120,18 C140,12 160,14 180,10 C190,8 200,6 200,6 L200,40 L0,40 Z"
                fill="url(#investGrad)"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transition: "opacity 0.8s ease-out 400ms",
                }}
              />
              <path
                d="M0,30 C20,28 40,25 60,22 C80,19 100,24 120,18 C140,12 160,14 180,10 C190,8 200,6 200,6"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="1.5"
                style={{
                  strokeDasharray: 300,
                  strokeDashoffset: isVisible ? 0 : 300,
                  transition: "stroke-dashoffset 1.5s ease-out 300ms",
                }}
              />
            </svg>
          </div>

          {/* Investment cards */}
          <div className="space-y-2">
            {INVESTMENTS.map((inv, i) => (
              <div
                key={inv.name}
                className="bg-card border border-border rounded-lg px-3 py-2 flex items-center justify-between"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateX(0)" : "translateX(12px)",
                  transition: `all 0.5s ease-out ${i * 120 + 500}ms`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[9px] font-bold ${
                    inv.positive ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger"
                  }`}>
                    {inv.name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-foreground block leading-tight">
                      {inv.name}
                    </span>
                    <span className="text-[8px] text-muted-foreground">{inv.type}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold text-foreground block leading-tight tabular-nums">
                    {inv.value}
                  </span>
                  <span className={`text-[9px] font-medium ${inv.positive ? "text-success" : "text-danger"}`}>
                    {inv.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}

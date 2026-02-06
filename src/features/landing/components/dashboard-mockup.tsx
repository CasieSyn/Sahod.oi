export function DashboardMockup() {
  return (
    <div className="rounded-xl shadow-2xl border border-border overflow-hidden">
      {/* Browser chrome */}
      <div className="bg-secondary px-4 py-3 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <div className="w-3 h-3 rounded-full bg-green-400" />
        </div>
        <div className="flex-1 bg-background/60 rounded-md px-3 py-1 text-xs text-muted-foreground text-center">
          sahod.io/dashboard
        </div>
      </div>

      {/* Dashboard content */}
      <div className="bg-background flex">
        {/* Mini sidebar */}
        <div className="w-12 bg-card border-r border-border p-2 flex flex-col items-center gap-3 py-4">
          <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center">
            <div className="w-3 h-3 rounded-sm bg-primary" />
          </div>
          <div className="w-5 h-5 rounded bg-muted" />
          <div className="w-5 h-5 rounded bg-muted" />
          <div className="w-5 h-5 rounded bg-muted" />
          <div className="w-5 h-5 rounded bg-muted" />
        </div>

        {/* Main content area */}
        <div className="flex-1 p-4 space-y-4">
          {/* Stat cards row */}
          <div className="grid grid-cols-4 gap-2">
            {/* Net Pay */}
            <div className="bg-card border border-border rounded-md p-2.5">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
                Net Pay
              </div>
              <div className="text-sm font-semibold text-foreground mt-1">
                ₱28,450
              </div>
              <div className="text-[9px] text-green-500 mt-0.5">+5.2%</div>
            </div>
            {/* Deductions */}
            <div className="bg-card border border-border rounded-md p-2.5">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
                Deductions
              </div>
              <div className="text-sm font-semibold text-foreground mt-1">
                ₱6,550
              </div>
              <div className="text-[9px] text-muted-foreground mt-0.5">
                Gov&apos;t
              </div>
            </div>
            {/* Savings Rate */}
            <div className="bg-card border border-border rounded-md p-2.5">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
                Savings Rate
              </div>
              <div className="text-sm font-semibold text-primary mt-1">32%</div>
              <div className="w-full bg-muted rounded-full h-1 mt-1">
                <div className="bg-primary h-1 rounded-full w-[32%]" />
              </div>
            </div>
            {/* 13th Month */}
            <div className="bg-card border border-border rounded-md p-2.5">
              <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
                13th Month
              </div>
              <div className="text-sm font-semibold text-foreground mt-1">
                ₱14,225
              </div>
              <div className="text-[9px] text-muted-foreground mt-0.5">
                Projected
              </div>
            </div>
          </div>

          {/* Chart area */}
          <div className="bg-card border border-border rounded-md p-3">
            <div className="text-[9px] text-muted-foreground uppercase tracking-wide mb-2">
              Monthly Income Trend
            </div>
            <svg
              viewBox="0 0 400 100"
              className="w-full h-16"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="chartGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--primary)"
                    stopOpacity="0.3"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--primary)"
                    stopOpacity="0.02"
                  />
                </linearGradient>
              </defs>
              <path
                d="M0,80 C40,75 60,60 100,55 C140,50 160,65 200,45 C240,25 260,30 300,20 C340,10 370,15 400,10 L400,100 L0,100 Z"
                fill="url(#chartGradient)"
              />
              <path
                d="M0,80 C40,75 60,60 100,55 C140,50 160,65 200,45 C240,25 260,30 300,20 C340,10 370,15 400,10"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Recent records */}
          <div className="bg-card border border-border rounded-md p-3 space-y-2">
            <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
              Recent Records
            </div>
            {[
              { label: "Jan 15 Cutoff", amount: "₱28,450", color: "bg-primary" },
              { label: "Jan 1 Cutoff", amount: "₱27,800", color: "bg-chart-3" },
              { label: "Dec 15 Cutoff", amount: "₱29,100", color: "bg-primary" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${row.color}`} />
                  <div className="text-[10px] text-muted-foreground">
                    {row.label}
                  </div>
                </div>
                <div className="text-[10px] font-medium text-foreground">
                  {row.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

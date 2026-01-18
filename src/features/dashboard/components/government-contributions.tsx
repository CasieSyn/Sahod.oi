"use client";

import { Calculator, Info } from "lucide-react";
import { ModernCard, ModernCardContent, ModernCardDescription, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import type { DashboardStats } from "@/types";

interface GovernmentContributionsProps {
  stats: DashboardStats;
}

// 2025 SSS Contribution Table (15% total: 5% employee, 10% employer)
const calculateSSS = (monthlySalary: number) => {
  const brackets = [
    { min: 0, max: 4249.99, msc: 4000, employee: 180, employer: 360 },
    { min: 4250, max: 4749.99, msc: 4500, employee: 202.50, employer: 405 },
    { min: 4750, max: 5249.99, msc: 5000, employee: 225, employer: 450 },
    { min: 5250, max: 5749.99, msc: 5500, employee: 247.50, employer: 495 },
    { min: 5750, max: 6249.99, msc: 6000, employee: 270, employer: 540 },
    { min: 6250, max: 6749.99, msc: 6500, employee: 292.50, employer: 585 },
    { min: 6750, max: 7249.99, msc: 7000, employee: 315, employer: 630 },
    { min: 7250, max: 7749.99, msc: 7500, employee: 337.50, employer: 675 },
    { min: 7750, max: 8249.99, msc: 8000, employee: 360, employer: 720 },
    { min: 8250, max: 8749.99, msc: 8500, employee: 382.50, employer: 765 },
    { min: 8750, max: 9249.99, msc: 9000, employee: 405, employer: 810 },
    { min: 9250, max: 9749.99, msc: 9500, employee: 427.50, employer: 855 },
    { min: 9750, max: 10249.99, msc: 10000, employee: 450, employer: 900 },
    { min: 10250, max: 10749.99, msc: 10500, employee: 472.50, employer: 945 },
    { min: 10750, max: 11249.99, msc: 11000, employee: 495, employer: 990 },
    { min: 11250, max: 11749.99, msc: 11500, employee: 517.50, employer: 1035 },
    { min: 11750, max: 12249.99, msc: 12000, employee: 540, employer: 1080 },
    { min: 12250, max: 12749.99, msc: 12500, employee: 562.50, employer: 1125 },
    { min: 12750, max: 13249.99, msc: 13000, employee: 585, employer: 1170 },
    { min: 13250, max: 13749.99, msc: 13500, employee: 607.50, employer: 1215 },
    { min: 13750, max: 14249.99, msc: 14000, employee: 630, employer: 1260 },
    { min: 14250, max: 14749.99, msc: 14500, employee: 652.50, employer: 1305 },
    { min: 14750, max: 15249.99, msc: 15000, employee: 675, employer: 1350 },
    { min: 15250, max: 15749.99, msc: 15500, employee: 697.50, employer: 1395 },
    { min: 15750, max: 16249.99, msc: 16000, employee: 720, employer: 1440 },
    { min: 16250, max: 16749.99, msc: 16500, employee: 742.50, employer: 1485 },
    { min: 16750, max: 17249.99, msc: 17000, employee: 765, employer: 1530 },
    { min: 17250, max: 17749.99, msc: 17500, employee: 787.50, employer: 1575 },
    { min: 17750, max: 18249.99, msc: 18000, employee: 810, employer: 1620 },
    { min: 18250, max: 18749.99, msc: 18500, employee: 832.50, employer: 1665 },
    { min: 18750, max: 19249.99, msc: 19000, employee: 855, employer: 1710 },
    { min: 19250, max: 19749.99, msc: 19500, employee: 877.50, employer: 1755 },
    { min: 19750, max: 20249.99, msc: 20000, employee: 900, employer: 1800 },
    { min: 20250, max: 20749.99, msc: 20500, employee: 922.50, employer: 1845 },
    { min: 20750, max: 21249.99, msc: 21000, employee: 945, employer: 1890 },
    { min: 21250, max: 21749.99, msc: 21500, employee: 967.50, employer: 1935 },
    { min: 21750, max: 22249.99, msc: 22000, employee: 990, employer: 1980 },
    { min: 22250, max: 22749.99, msc: 22500, employee: 1012.50, employer: 2025 },
    { min: 22750, max: 23249.99, msc: 23000, employee: 1035, employer: 2070 },
    { min: 23250, max: 23749.99, msc: 23500, employee: 1057.50, employer: 2115 },
    { min: 23750, max: 24249.99, msc: 24000, employee: 1080, employer: 2160 },
    { min: 24250, max: 24749.99, msc: 24500, employee: 1102.50, employer: 2205 },
    { min: 24750, max: 25249.99, msc: 25000, employee: 1125, employer: 2250 },
    { min: 25250, max: 25749.99, msc: 25500, employee: 1147.50, employer: 2295 },
    { min: 25750, max: 26249.99, msc: 26000, employee: 1170, employer: 2340 },
    { min: 26250, max: 26749.99, msc: 26500, employee: 1192.50, employer: 2385 },
    { min: 26750, max: 27249.99, msc: 27000, employee: 1215, employer: 2430 },
    { min: 27250, max: 27749.99, msc: 27500, employee: 1237.50, employer: 2475 },
    { min: 27750, max: 28249.99, msc: 28000, employee: 1260, employer: 2520 },
    { min: 28250, max: 28749.99, msc: 28500, employee: 1282.50, employer: 2565 },
    { min: 28750, max: 29249.99, msc: 29000, employee: 1305, employer: 2610 },
    { min: 29250, max: 29749.99, msc: 29500, employee: 1327.50, employer: 2655 },
    { min: 29750, max: 30249.99, msc: 30000, employee: 1350, employer: 2700 },
    { min: 30250, max: 34999.99, msc: 32500, employee: 1462.50, employer: 2925 },
  ];

  if (monthlySalary >= 35000) {
    return { msc: 35000, employee: 1750, employer: 3500, total: 5250 };
  }

  const bracket = brackets.find(b => monthlySalary >= b.min && monthlySalary <= b.max);
  if (bracket) {
    return { msc: bracket.msc, employee: bracket.employee, employer: bracket.employer, total: bracket.employee + bracket.employer };
  }

  return { msc: 4000, employee: 180, employer: 360, total: 540 };
};

// PhilHealth 2024-2025 (5% rate)
const calculatePhilHealth = (monthlySalary: number) => {
  const floor = 10000;
  const ceiling = 100000;
  const rate = 0.05;

  let base = monthlySalary;
  if (base < floor) base = floor;
  if (base > ceiling) base = ceiling;

  const total = base * rate;
  const employee = total / 2;
  const employer = total / 2;

  return { base, employee, employer, total };
};

// Pag-IBIG 2024-2025
const calculatePagIbig = (monthlySalary: number) => {
  const mfs = 10000; // Maximum Fund Salary
  const base = monthlySalary > mfs ? mfs : monthlySalary;
  const rate = monthlySalary <= 1500 ? 0.01 : 0.02;

  const employee = Math.min(base * rate, 200);
  const employer = Math.min(base * 0.02, 200);

  return { base, employee, employer, total: employee + employer };
};

export function GovernmentContributions({ stats }: GovernmentContributionsProps) {
  const monthlySalary = stats.basicSalary;

  const sss = calculateSSS(monthlySalary);
  const philhealth = calculatePhilHealth(monthlySalary);
  const pagibig = calculatePagIbig(monthlySalary);

  const totalEmployee = sss.employee + philhealth.employee + pagibig.employee;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <ModernCard>
      <ModernCardHeader>
        <div className="flex items-start justify-between">
          <div>
            <ModernCardTitle>Government Contributions</ModernCardTitle>
            <ModernCardDescription>Based on current 2025 rates</ModernCardDescription>
          </div>
          <div className="rounded-lg bg-primary/10 p-2">
            <Calculator className="size-4 text-primary" />
          </div>
        </div>
      </ModernCardHeader>
      <ModernCardContent className="space-y-6">
        {/* SSS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold">SSS</h4>
              <span className="text-xs text-muted-foreground">(15% total)</span>
            </div>
            <span className="text-sm font-bold text-primary">{formatCurrency(totalEmployee)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employee (5%)</p>
              <p className="font-semibold">{formatCurrency(sss.employee)}</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employer (10%)</p>
              <p className="font-semibold">{formatCurrency(sss.employer)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Info className="size-3" />
            <span>MSC: {formatCurrency(sss.msc)}</span>
          </div>
        </div>

        {/* PhilHealth */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold">PhilHealth</h4>
              <span className="text-xs text-muted-foreground">(5% total)</span>
            </div>
            <span className="text-sm font-bold text-primary">{formatCurrency(philhealth.employee)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employee (2.5%)</p>
              <p className="font-semibold">{formatCurrency(philhealth.employee)}</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employer (2.5%)</p>
              <p className="font-semibold">{formatCurrency(philhealth.employer)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Info className="size-3" />
            <span>Base: {formatCurrency(philhealth.base)} (₱10k-100k range)</span>
          </div>
        </div>

        {/* Pag-IBIG */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold">Pag-IBIG</h4>
              <span className="text-xs text-muted-foreground">(2-4% total)</span>
            </div>
            <span className="text-sm font-bold text-primary">{formatCurrency(pagibig.employee)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employee ({monthlySalary <= 1500 ? '1%' : '2%'})</p>
              <p className="font-semibold">{formatCurrency(pagibig.employee)}</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-muted-foreground mb-1">Employer (2%)</p>
              <p className="font-semibold">{formatCurrency(pagibig.employer)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Info className="size-3" />
            <span>MFS: {formatCurrency(pagibig.base)} (₱10k max)</span>
          </div>
        </div>

        {/* Total Summary */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Total Monthly Deductions</span>
            <span className="text-lg font-bold text-destructive">{formatCurrency(totalEmployee)}</span>
          </div>
          <div className="rounded-lg bg-emerald/5 border border-emerald/20 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Net Pay After Deductions</span>
              <span className="font-bold text-emerald">{formatCurrency(monthlySalary - totalEmployee)}</span>
            </div>
          </div>
        </div>
      </ModernCardContent>
    </ModernCard>
  );
}

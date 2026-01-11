export const DEDUCTION_PRESETS = {
  SSS: 237.5,
  PhilHealth: 125,
  "Pag-IBIG": 93.53,
} as const;

export type DeductionType = keyof typeof DEDUCTION_PRESETS | "Adjustment";

export const DEDUCTION_COLORS: Record<string, string> = {
  SSS: "#ef4444",
  PhilHealth: "#f97316",
  "Pag-IBIG": "#eab308",
  Adjustment: "#6b7280",
};

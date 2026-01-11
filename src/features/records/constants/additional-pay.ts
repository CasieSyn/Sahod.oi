export const ADDITIONAL_PAY_TYPES = [
  "Bonus/Incentives",
  "Holiday Pay",
  "Rest Day Premium",
  "13th Month Pay",
  "Adjustment",
] as const;

export type AdditionalPayType = (typeof ADDITIONAL_PAY_TYPES)[number];

export const ADDITIONAL_PAY_COLORS: Record<AdditionalPayType, string> = {
  "Bonus/Incentives": "#22c55e",
  "Holiday Pay": "#3b82f6",
  "Rest Day Premium": "#8b5cf6",
  "13th Month Pay": "#f59e0b",
  Adjustment: "#6b7280",
};

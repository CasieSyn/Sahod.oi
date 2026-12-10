// Database types
export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  /** Missing on databases that have not run the migration yet; treat as true. */
  investments_enabled?: boolean;
  /** Same: missing until its migration is run; treat as true. */
  savings_enabled?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: "income" | "deduction";
  color: string;
  default_amount: number | null;
  created_at: string;
}

export interface PayRecord {
  id: string;
  user_id: string;
  category_id: string | null;
  parent_record_id: string | null;
  investment_id: string | null;
  amount: number;
  type: "income" | "deduction";
  description: string | null;
  date: string;
  created_at: string;
  updated_at: string;
  // Joined data
  category?: Category;
  linkedDeductions?: PayRecord[];
  investment?: Investment;
}

// Form types
export interface PayRecordFormData {
  amount: number;
  type: "income" | "deduction";
  category_id: string;
  description: string;
  date: string;
}

export interface CategoryFormData {
  name: string;
  type: "income" | "deduction";
  color: string;
}

export interface ProfileFormData {
  full_name: string;
}

// Auth types
export interface AuthFormData {
  email: string;
  password: string;
}

// Action result types
export interface ActionResult {
  error?: string;
  success?: boolean;
}

// Dashboard stats
export interface DashboardStats {
  basicSalary: number;
  additionalPay: number;
  totalEntitlements: number;
  totalDeductions: number;
  netPay: number;
  recordCount: number;
  trends?: {
    basicSalary: number;
    additionalPay: number;
    totalEntitlements: number;
    totalDeductions: number;
    netPay: number;
  };
}

export interface MonthlyData {
  month: string;
  income: number;
  deductions: number;
  net: number;
}

export interface CategoryBreakdown {
  name: string;
  value: number;
  color: string;
  type: "income" | "deduction";
}

// Budget types
export interface Budget {
  id: string;
  user_id: string;
  name: string;
  needs_percentage: number;
  wants_percentage: number;
  savings_percentage: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BudgetCategory {
  id: string;
  budget_id: string;
  user_id: string;
  name: string;
  type: "needs" | "wants" | "savings";
  parent_id: string | null;
  percentage: number;
  color: string;
  created_at?: string;
  updated_at?: string;
  children?: BudgetCategory[];
  linked_categories?: string[];
}

export interface BudgetCategoryLink {
  id: string;
  budget_category_id: string;
  pay_category_id: string;
  user_id: string;
}

export interface BudgetAllocation {
  allocated: number;
  spent: number;
  remaining: number;
  percentage: number;
}

export interface BudgetStats {
  netPay: number;
  needs: BudgetAllocation;
  wants: BudgetAllocation;
  savings: BudgetAllocation;
}

// Reminder types
export interface Reminder {
  id: string;
  user_id: string;
  investment_id: string | null;
  title: string;
  description: string | null;
  reminder_date: string;
  reminder_type: "salary" | "tax" | "contribution" | "bill" | "custom" | "investment";
  status: "pending" | "completed" | "dismissed";
  notification_sent: boolean;
  is_recurring: boolean;
  recurrence_pattern: "none" | "weekly" | "monthly" | "yearly" | null;
  recurrence_end_date: string | null;
  parent_reminder_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReminderFormData {
  title: string;
  description: string;
  reminder_date: string;
  reminder_type: "salary" | "tax" | "contribution" | "bill" | "custom" | "investment";
  is_recurring: boolean;
  recurrence_pattern: "none" | "weekly" | "monthly" | "yearly";
  recurrence_end_date: string;
  investment_id?: string;
}

// Joined types for UI display
export interface ReminderWithInvestment extends Reminder {
  investment?: Pick<Investment, "id" | "name" | "investment_type" | "amount">;
}

// Investment types
export interface Investment {
  id: string;
  user_id: string;
  parent_investment_id: string | null;
  name: string;
  investment_type: "stocks" | "crypto" | "real_estate" | "bonds" | "mutual_funds" | "business" | "profit_share_12m" | "profit_share_16m" | "other";
  amount: number;
  current_value: number | null;
  transaction_type: "buy" | "sell" | "dividend" | "interest";
  transaction_date: string;
  start_date: string | null;
  notes: string | null;
  auto_create_reminder: boolean;
  reminder_duration_months: number;
  created_at: string;
  updated_at: string;
  // Joined data
  children?: Investment[];
}

export interface InvestmentFormData {
  parent_investment_id?: string;
  name: string;
  investment_type: "stocks" | "crypto" | "real_estate" | "bonds" | "mutual_funds" | "business" | "profit_share_12m" | "profit_share_16m" | "other";
  amount: number;
  current_value: number;
  transaction_type: "buy" | "sell" | "dividend" | "interest";
  transaction_date: string;
  start_date?: string;
  notes: string;
  auto_create_reminder: boolean;
  reminder_duration_months: number;
}

// Joined types for UI display
export interface InvestmentWithReminders extends Investment {
  reminders?: Pick<Reminder, "id" | "title" | "reminder_date" | "status">[];
}

export interface InvestmentStats {
  totalInvested: number;
  currentValue: number;
  totalPayouts: number;
  totalReturns: number;
  returnPercentage: number;
  byType: {
    type: string;
    invested: number;
    currentValue: number;
    count: number;
  }[];
}

// Savings Card types
export interface SavingsCard {
  id: string;
  user_id: string;
  title: string;
  current_amount: number;
  target_amount: number | null;
  color: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

/** One deposit into, or withdrawal from, a savings goal. */
export interface SavingsTransaction {
  id: string;
  user_id: string;
  savings_card_id: string;
  type: "deposit" | "withdrawal";
  /** Always positive; `type` gives the direction. */
  amount: number;
  note: string | null;
  date: string;
  created_at: string;
}

export interface SavingsCardFormData {
  title: string;
  current_amount: number;
  target_amount: number | null;
  color: string;
}

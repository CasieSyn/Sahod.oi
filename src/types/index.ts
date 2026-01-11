// Database types
export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: "income" | "deduction";
  color: string;
  created_at: string;
}

export interface PayRecord {
  id: string;
  user_id: string;
  category_id: string | null;
  parent_record_id: string | null;
  amount: number;
  type: "income" | "deduction";
  description: string | null;
  date: string;
  created_at: string;
  updated_at: string;
  // Joined data
  category?: Category;
  linkedDeductions?: PayRecord[];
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

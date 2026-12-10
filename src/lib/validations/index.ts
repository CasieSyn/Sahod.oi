import { z } from "zod";

// Auth schemas
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// Reminder schemas
export const reminderSchema = z
  .object({
    title: z
      .string()
      .min(1, "Title is required")
      .max(100, "Title must be less than 100 characters"),
    description: z
      .string()
      .max(500, "Description must be less than 500 characters")
      .optional()
      .or(z.literal("")),
    reminder_date: z
      .string()
      .min(1, "Date is required")
      .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
    reminder_type: z.enum(["salary", "tax", "contribution", "bill", "custom", "investment"], {
      error: "Please select a reminder type",
    }),
    is_recurring: z.boolean().default(false),
    recurrence_pattern: z.enum(["none", "weekly", "monthly", "yearly"]).default("none"),
    recurrence_end_date: z.string().optional().or(z.literal("")),
    investment_id: z.string().uuid().optional().or(z.literal("")).or(z.literal("none")),
  })
  .refine(
    (data) => {
      if (data.is_recurring && data.recurrence_pattern !== "none") {
        return !!data.recurrence_end_date;
      }
      return true;
    },
    {
      message: "End date is required for recurring reminders",
      path: ["recurrence_end_date"],
    }
  );

// Investment schemas
const investmentTypeEnum = z.enum([
  "stocks",
  "crypto",
  "real_estate",
  "bonds",
  "mutual_funds",
  "business",
  "profit_share_12m",
  "profit_share_16m",
  "other",
]);

const transactionTypeEnum = z.enum(["buy", "sell", "dividend", "interest"]);

export const investmentSchema = z.object({
  name: z
    .string()
    .min(1, "Investment name is required")
    .max(100, "Name must be less than 100 characters"),
  parent_investment_id: z.string().optional(),
  investment_type: investmentTypeEnum,
  transaction_type: transactionTypeEnum,
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0"),
  current_value: z
    .number({ error: "Current value must be a valid number" })
    .positive("Current value must be greater than 0")
    .optional()
    .nullable(),
  transaction_date: z
    .string()
    .min(1, "Transaction date is required")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
  start_date: z.string().optional().nullable(),
  notes: z
    .string()
    .max(500, "Notes must be less than 500 characters")
    .optional()
    .nullable()
    .or(z.literal("")),
  auto_create_reminder: z.boolean().default(false),
  reminder_duration_months: z
    .number()
    .int("Duration must be a whole number")
    .min(1, "Duration must be at least 1 month")
    .max(120, "Duration cannot exceed 10 years")
    .default(12),
});

// Quick return schema (for adding child investments from parent)
const returnTypeEnum = z.enum(["dividend", "interest", "sell"]);

export const quickReturnSchema = z.object({
  transaction_type: returnTypeEnum,
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0"),
  transaction_date: z
    .string()
    .min(1, "Date is required")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
  notes: z
    .string()
    .max(500, "Notes must be less than 500 characters")
    .optional()
    .nullable()
    .or(z.literal("")),
  investment_type: investmentTypeEnum,
});

// Record as income schema (for creating pay record from investment)
export const recordAsIncomeSchema = z.object({
  investment_id: z.string().uuid("Invalid investment"),
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0"),
  date: z
    .string()
    .min(1, "Date is required")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
  category_id: z.string().uuid().optional().nullable().or(z.literal("")),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .nullable()
    .or(z.literal("")),
});

// Category schema
export const categorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(50, "Name must be less than 50 characters"),
  type: z.enum(["income", "deduction"]),
  color: z.string().min(1, "Please select a color"),
  default_amount: z
    .number({ error: "Amount must be a valid number" })
    .nonnegative("Amount cannot be negative")
    .optional()
    .nullable(),
});

// Pay record schema
export const payRecordSchema = z.object({
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0"),
  type: z.enum(["income", "deduction"]),
  category_id: z.string().min(1, "Please select a category"),
  description: z
    .string()
    .max(200, "Description must be less than 200 characters")
    .optional()
    .or(z.literal("")),
  date: z.string().min(1, "Date is required"),
});

// Budget schema
export const budgetSchema = z.object({
  name: z
    .string()
    .min(1, "Budget name is required")
    .max(50, "Name must be less than 50 characters"),
  needs_percentage: z
    .number({ error: "Must be a valid number" })
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100%"),
  wants_percentage: z
    .number({ error: "Must be a valid number" })
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100%"),
  savings_percentage: z
    .number({ error: "Must be a valid number" })
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100%"),
});

// Savings Card schema
export const savingsCardSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(50, "Title must be less than 50 characters"),
  current_amount: z
    .number({ error: "Amount must be a valid number" })
    .nonnegative("Amount cannot be negative"),
  target_amount: z
    .number({ error: "Target must be a valid number" })
    .positive("Target must be greater than 0")
    .optional()
    .nullable(),
  color: z.string().min(1, "Please select a color").default("#10b981"),
});

// Savings deposit / withdrawal schema
export const savingsTransactionSchema = z.object({
  savings_card_id: z.string().uuid("Invalid savings goal"),
  type: z.enum(["deposit", "withdrawal"], {
    error: "Choose deposit or withdrawal",
  }),
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0")
    .max(9999999999.99, "Amount is too large"),
  note: z
    .string()
    .max(200, "Note must be less than 200 characters")
    .optional()
    .or(z.literal("")),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
});

// Budget Expense schema
export const budgetExpenseSchema = z.object({
  budget_category_id: z.string().uuid("Invalid budget category"),
  amount: z
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than 0"),
  description: z
    .string()
    .max(200, "Description must be less than 200 characters")
    .optional()
    .or(z.literal("")),
  date: z
    .string()
    .min(1, "Date is required")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ReminderInput = z.infer<typeof reminderSchema>;
export type InvestmentInput = z.infer<typeof investmentSchema>;
export type QuickReturnInput = z.infer<typeof quickReturnSchema>;
export type RecordAsIncomeInput = z.infer<typeof recordAsIncomeSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type PayRecordInput = z.infer<typeof payRecordSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type SavingsCardInput = z.infer<typeof savingsCardSchema>;
export type SavingsTransactionInput = z.infer<typeof savingsTransactionSchema>;
export type BudgetExpenseInput = z.infer<typeof budgetExpenseSchema>;

// Validation helper for server actions
export function validateFormData<T>(
  schema: z.ZodSchema<T>,
  formData: FormData
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const rawData: Record<string, unknown> = {};

  // Define fields by type
  const numberFields = [
    "amount",
    "current_value",
    "current_amount",
    "target_amount",
    "default_amount",
    "needs_percentage",
    "wants_percentage",
    "savings_percentage",
    "reminder_duration_months",
  ];
  const booleanFields = ["is_recurring", "auto_create_reminder"];

  formData.forEach((value, key) => {
    if (numberFields.includes(key)) {
      // Handle number fields
      const num = parseFloat(value as string);
      rawData[key] = isNaN(num) ? value : num;
    } else if (booleanFields.includes(key)) {
      // Handle boolean fields
      rawData[key] = value === "true";
    } else {
      rawData[key] = value;
    }
  });

  const result = schema.safeParse(rawData);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string> = {};
  // Zod v4 uses .issues instead of .errors
  result.error.issues.forEach((issue) => {
    const path = issue.path.join(".");
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  });

  return { success: false, errors };
}

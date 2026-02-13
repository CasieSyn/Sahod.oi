import {
  Receipt,
  PiggyBank,
  TrendingUp,
  Calculator,
  FileSpreadsheet,
  Clock,
  AlertTriangle,
  Check,
} from "lucide-react";

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export const HERO_CONTENT = {
  badge: "SALARY TRACKER",
  headline: {
    line1: "Track Your Sahod,",
    line2: "Grow Your ",
    accent: "Savings",
  },
  subtitle:
    "The all-in-one salary tracker built for Filipino employees. Auto-compute SSS, PhilHealth, and Pag-IBIG deductions. Budget smarter with the 50/30/20 rule.",
  ctaPrimary: "Get started — it's free",
  ctaSecondary: "See how it works",
  trustLine: "Free forever. No credit card required.",
} as const;

export const FEATURES = [
  {
    icon: Receipt,
    title: "Salary Records & Deductions",
    description:
      "Log every cutoff — basic salary, overtime, holiday pay, 13th month. SSS, PhilHealth, and Pag-IBIG auto-computed from latest contribution tables.",
  },
  {
    icon: PiggyBank,
    title: "Smart Budget Planning",
    description:
      "Apply the 50/30/20 rule with one click. Custom sub-categories for Needs, Wants, and Savings. Track actual spending against your budget in real-time.",
  },
  {
    icon: TrendingUp,
    title: "Investments & Reminders",
    description:
      "Track stocks, crypto, mutual funds, and real estate in one place. Set recurring reminders for contribution deadlines, bill payments, and salary dates.",
  },
] as const;

export const STEPS = [
  {
    number: 1,
    title: "Create Your Account",
    description: "Sign up in seconds with just your email. Free forever, no credit card required.",
  },
  {
    number: 2,
    title: "Record Your Sahod",
    description: "Enter your salary per cutoff. Government deductions auto-compute instantly.",
  },
  {
    number: 3,
    title: "Set Your Budget",
    description: "Choose 50/30/20 or customize your own. Allocate every peso with purpose.",
  },
  {
    number: 4,
    title: "Watch It Grow",
    description: "Dashboard shows trends, savings rate, and 13th month projection over time.",
  },
] as const;

export const COMPARISON = {
  spreadsheet: {
    label: "Spreadsheets",
    icon: FileSpreadsheet,
    painPoints: [
      { icon: Clock, text: "Manually compute SSS, PhilHealth, Pag-IBIG every cutoff" },
      { icon: AlertTriangle, text: "Formulas break when contribution tables update" },
      { icon: AlertTriangle, text: "No budget tracking — just raw numbers" },
      { icon: Clock, text: "Forget payment deadlines and due dates" },
      { icon: AlertTriangle, text: "No visual trends or insights" },
    ],
  },
  sahodio: {
    label: "Sahod.io",
    icon: Calculator,
    benefits: [
      { icon: Check, text: "Government deductions auto-computed instantly" },
      { icon: Check, text: "Always up-to-date contribution tables" },
      { icon: Check, text: "Built-in 50/30/20 budget planner" },
      { icon: Check, text: "Reminders for every deadline" },
      { icon: Check, text: "Dashboard with trends, charts, and projections" },
    ],
  },
} as const;

export const PRICING = {
  plan: "Free Forever",
  price: "₱0",
  description: "Everything you need to manage your sahod. No hidden fees, no premium tiers.",
  features: [
    "Unlimited salary records",
    "SSS, PhilHealth, Pag-IBIG auto-computation",
    "50/30/20 budget planner",
    "Custom expense categories",
    "Investment portfolio tracking",
    "Recurring reminders",
    "13th month pay projection",
    "Dashboard with charts & trends",
    "Dark mode",
    "Mobile responsive",
  ],
} as const;

export const FAQ_ITEMS = [
  {
    question: "Is Sahod.io really free?",
    answer:
      "Yes, completely free. No credit card required, no hidden fees, no premium tier. We built Sahod.io to help Filipino employees manage their salary better.",
  },
  {
    question: "Is my salary data secure?",
    answer:
      "Your data is stored securely with Supabase, which uses enterprise-grade encryption (AES-256) and row-level security. Your salary information is never shared with third parties.",
  },
  {
    question: "How does the SSS/PhilHealth/Pag-IBIG computation work?",
    answer:
      "We use the latest government contribution tables to automatically compute your deductions based on your salary. When the government updates the tables, we update ours — so you always get accurate numbers.",
  },
  {
    question: "Can I track salary from multiple employers?",
    answer:
      "Yes. You can log salary records from different sources and track them all in one dashboard. Each record is independent, so freelancers and employees with side jobs can use it too.",
  },
  {
    question: "What is the 50/30/20 budget rule?",
    answer:
      "It's a budgeting method where you allocate 50% of your income to Needs (rent, utilities, groceries), 30% to Wants (dining, entertainment), and 20% to Savings and investments. Sahod.io automates this allocation and lets you customize the categories.",
  },
  {
    question: "Can I export my data?",
    answer:
      "We're actively working on data export features. Your data is always yours — we believe in data portability.",
  },
] as const;

export const FEATURE_DEEP_DIVE = [
  {
    badge: "Salary Records",
    icon: Receipt,
    title: "Every Cutoff, Auto-Computed",
    description:
      "Log basic salary, overtime, holiday pay, and 13th month. Government deductions compute instantly from the latest tables.",
    subFeatures: [
      { label: "SSS", description: "Auto-computed from latest contribution table" },
      { label: "PhilHealth", description: "Premium rate auto-applied" },
      { label: "Pag-IBIG", description: "Mandatory & MP2 contributions" },
      { label: "Withholding Tax", description: "BIR tax table integrated" },
    ],
    mockup: "salary" as const,
  },
  {
    badge: "Budget Planning",
    icon: PiggyBank,
    title: "The 50/30/20 Rule, One Click",
    description:
      "Allocate every peso with purpose. Set up the 50/30/20 rule instantly, or customize categories to match your lifestyle.",
    subFeatures: [
      { label: "Needs (50%)", description: "Rent, utilities, groceries" },
      { label: "Wants (30%)", description: "Dining, entertainment, shopping" },
      { label: "Savings (20%)", description: "Emergency fund, investments" },
      { label: "Custom splits", description: "Adjust percentages freely" },
    ],
    mockup: "budget" as const,
  },
  {
    badge: "Investments & Reminders",
    icon: TrendingUp,
    title: "Track Growth, Never Miss a Deadline",
    description:
      "Monitor stocks, crypto, mutual funds, and real estate in one dashboard. Set recurring reminders so you never miss a payment.",
    subFeatures: [
      { label: "Multi-asset", description: "Stocks, crypto, mutual funds, real estate" },
      { label: "Reminders", description: "Bills, contributions, salary dates" },
      { label: "Returns", description: "Track gains across all investments" },
      { label: "Timeline", description: "Full history of every transaction" },
    ],
    mockup: "investments" as const,
  },
] as const;

export const FOOTER_LINKS = {
  product: [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
  account: [
    { label: "Log in", href: "/login" },
    { label: "Sign up", href: "/signup" },
  ],
} as const;

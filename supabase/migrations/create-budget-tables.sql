-- Budget Tables Migration
-- Creates budgets, budget_categories, and budget_category_links tables with RLS

-- ============================================
-- Tables
-- ============================================

-- Budgets table (stores main budget allocation like 50/30/20)
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT 'My Budget',
  needs_percentage DECIMAL(5,2) NOT NULL DEFAULT 50 CHECK (needs_percentage >= 0 AND needs_percentage <= 100),
  wants_percentage DECIMAL(5,2) NOT NULL DEFAULT 30 CHECK (wants_percentage >= 0 AND wants_percentage <= 100),
  savings_percentage DECIMAL(5,2) NOT NULL DEFAULT 20 CHECK (savings_percentage >= 0 AND savings_percentage <= 100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT percentages_sum_100 CHECK (needs_percentage + wants_percentage + savings_percentage = 100)
);

-- Budget categories table (sub-budgets like Groceries, Entertainment, etc.)
CREATE TABLE IF NOT EXISTS budget_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('needs', 'wants', 'savings')),
  parent_id UUID REFERENCES budget_categories(id) ON DELETE CASCADE,
  percentage DECIMAL(5,2) NOT NULL DEFAULT 0 CHECK (percentage >= 0 AND percentage <= 100),
  color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budget category links (links budget categories to pay categories for tracking)
CREATE TABLE IF NOT EXISTS budget_category_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_category_id UUID REFERENCES budget_categories(id) ON DELETE CASCADE NOT NULL,
  pay_category_id UUID REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(budget_category_id, pay_category_id)
);

-- ============================================
-- Indexes
-- ============================================

CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_active ON budgets(is_active);
CREATE INDEX IF NOT EXISTS idx_budget_categories_user_id ON budget_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_budget_id ON budget_categories(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_type ON budget_categories(type);
CREATE INDEX IF NOT EXISTS idx_budget_categories_parent_id ON budget_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_budget_category_links_user_id ON budget_category_links(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_category_links_budget_category_id ON budget_category_links(budget_category_id);
CREATE INDEX IF NOT EXISTS idx_budget_category_links_pay_category_id ON budget_category_links(pay_category_id);

-- ============================================
-- Row Level Security
-- ============================================

-- Enable RLS on all budget tables
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_category_links ENABLE ROW LEVEL SECURITY;

-- Budgets policies
CREATE POLICY "Users can view own budgets" ON budgets
  FOR SELECT USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own budgets" ON budgets
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own budgets" ON budgets
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own budgets" ON budgets
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- Budget categories policies
CREATE POLICY "Users can view own budget categories" ON budget_categories
  FOR SELECT USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own budget categories" ON budget_categories
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own budget categories" ON budget_categories
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own budget categories" ON budget_categories
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- Budget category links policies
CREATE POLICY "Users can view own budget category links" ON budget_category_links
  FOR SELECT USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own budget category links" ON budget_category_links
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own budget category links" ON budget_category_links
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own budget category links" ON budget_category_links
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ============================================
-- Functions & Triggers
-- ============================================

-- Function to update updated_at timestamp for budgets
CREATE OR REPLACE FUNCTION update_budget_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at for budgets
DROP TRIGGER IF EXISTS update_budgets_updated_at ON budgets;
CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_budget_updated_at();

-- Function to update updated_at timestamp for budget_categories
CREATE OR REPLACE FUNCTION update_budget_category_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at for budget_categories
DROP TRIGGER IF EXISTS update_budget_categories_updated_at ON budget_categories;
CREATE TRIGGER update_budget_categories_updated_at
  BEFORE UPDATE ON budget_categories
  FOR EACH ROW EXECUTE FUNCTION update_budget_category_updated_at();

-- Migration: Add parent_investment_id column to existing investments table
-- This adds support for hierarchical parent-child investment relationships

-- Add the parent_investment_id column
ALTER TABLE investments
ADD COLUMN IF NOT EXISTS parent_investment_id UUID REFERENCES investments(id) ON DELETE CASCADE;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_investments_parent_id ON investments(parent_investment_id);

-- No need to update RLS policies - they already work with the new column

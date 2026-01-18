-- Migration: Add start_date column to investments table
-- This adds support for tracking when an investment started (for payout schedule calculations)

-- Add the start_date column
ALTER TABLE investments
ADD COLUMN IF NOT EXISTS start_date DATE;

-- For existing investments, default start_date to transaction_date
UPDATE investments
SET start_date = transaction_date
WHERE start_date IS NULL AND parent_investment_id IS NULL;

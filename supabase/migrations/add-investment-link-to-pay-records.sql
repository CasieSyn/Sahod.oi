-- Add investment_id column to pay_records for linking income to investments
ALTER TABLE pay_records
ADD COLUMN IF NOT EXISTS investment_id UUID REFERENCES investments(id) ON DELETE SET NULL;

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_pay_records_investment_id ON pay_records(investment_id);

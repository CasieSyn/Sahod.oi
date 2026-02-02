-- Savings Cards table for tracking savings goals
CREATE TABLE IF NOT EXISTS savings_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  current_amount DECIMAL(12,2) DEFAULT 0,
  target_amount DECIMAL(12,2) NULL,
  color TEXT DEFAULT '#10b981',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE savings_cards ENABLE ROW LEVEL SECURITY;

-- RLS policy: Users can only access their own savings cards
CREATE POLICY "Users can manage own savings cards"
  ON savings_cards FOR ALL
  USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_savings_cards_user_id ON savings_cards(user_id);
CREATE INDEX IF NOT EXISTS idx_savings_cards_display_order ON savings_cards(user_id, display_order);

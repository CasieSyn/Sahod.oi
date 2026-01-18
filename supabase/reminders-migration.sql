-- Reminders table migration
-- Run this in Supabase SQL Editor to add reminders functionality

-- ============================================
-- Tables
-- ============================================

-- Reminders table
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  reminder_date TIMESTAMPTZ NOT NULL,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('salary', 'tax', 'contribution', 'bill', 'custom')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'dismissed')),
  notification_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Indexes
-- ============================================

CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_date ON reminders(reminder_date);
CREATE INDEX IF NOT EXISTS idx_reminders_status ON reminders(status);
CREATE INDEX IF NOT EXISTS idx_reminders_type ON reminders(reminder_type);

-- ============================================
-- Row Level Security
-- ============================================

-- Enable RLS
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- Reminders policies
CREATE POLICY "Users can view own reminders" ON reminders
  FOR SELECT USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own reminders" ON reminders
  FOR INSERT WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own reminders" ON reminders
  FOR UPDATE USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own reminders" ON reminders
  FOR DELETE USING ((SELECT auth.uid()) = user_id);

-- ============================================
-- Functions
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_reminder_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at
DROP TRIGGER IF EXISTS update_reminders_updated_at ON reminders;
CREATE TRIGGER update_reminders_updated_at
  BEFORE UPDATE ON reminders
  FOR EACH ROW EXECUTE FUNCTION update_reminder_updated_at();

-- Function to create default reminders for Philippine payroll
CREATE OR REPLACE FUNCTION create_default_reminders_for_user(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
  current_year INT := EXTRACT(YEAR FROM CURRENT_DATE);
  current_month INT := EXTRACT(MONTH FROM CURRENT_DATE);
BEGIN
  -- 13th Month Pay Reminder (December 15)
  IF current_month <= 12 THEN
    INSERT INTO reminders (user_id, title, description, reminder_date, reminder_type)
    VALUES (
      user_uuid,
      '13th Month Pay Due',
      'Your 13th month pay should be released by December 24. Check with your employer if you haven''t received it yet.',
      MAKE_TIMESTAMP(current_year, 12, 15, 9, 0, 0),
      'salary'
    );
  END IF;

  -- Tax Filing Reminder (April 1)
  INSERT INTO reminders (user_id, title, description, reminder_date, reminder_type)
  VALUES (
    user_uuid,
    'Annual Income Tax Return Due',
    'File your BIR Form 1700/1701 by April 15. Don''t forget to claim your tax-exempt benefits!',
    MAKE_TIMESTAMP(current_year + 1, 4, 1, 9, 0, 0),
    'tax'
  );

  -- SSS Contribution Check (Monthly - 10th)
  IF current_month < 12 THEN
    INSERT INTO reminders (user_id, title, description, reminder_date, reminder_type)
    VALUES (
      user_uuid,
      'SSS Contribution Check',
      'Verify your SSS contributions for this month are correctly deducted.',
      MAKE_TIMESTAMP(current_year, current_month + 1, 10, 9, 0, 0),
      'contribution'
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

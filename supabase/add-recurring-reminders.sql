-- Migration to add recurring reminder features
-- Run this if you already have the reminders table and want to add recurrence support

-- Add new columns for recurrence
ALTER TABLE reminders
ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS recurrence_pattern TEXT CHECK (recurrence_pattern IN ('none', 'weekly', 'monthly', 'yearly')),
ADD COLUMN IF NOT EXISTS recurrence_end_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS parent_reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_reminders_parent_id ON reminders(parent_reminder_id);
CREATE INDEX IF NOT EXISTS idx_reminders_recurring ON reminders(is_recurring);

-- Update existing reminders to have default values
UPDATE reminders
SET is_recurring = FALSE, recurrence_pattern = 'none'
WHERE is_recurring IS NULL;

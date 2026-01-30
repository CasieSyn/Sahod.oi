-- Add auto_create_reminder and reminder_duration_months columns to investments table
ALTER TABLE investments
ADD COLUMN IF NOT EXISTS auto_create_reminder BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS reminder_duration_months INTEGER DEFAULT 12;

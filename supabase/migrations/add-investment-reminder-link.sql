-- Migration: Add proper investment-reminder FK relationship
-- This migration adds a direct FK link between reminders and investments,
-- replacing the fragile name-based matching system.

-- ============================================
-- Step 1: Add investment_id FK to reminders
-- ============================================

-- Add investment_id column (nullable for backwards compatibility)
ALTER TABLE reminders
ADD COLUMN IF NOT EXISTS investment_id UUID REFERENCES investments(id) ON DELETE SET NULL;

-- Create index for performance on FK lookups
CREATE INDEX IF NOT EXISTS idx_reminders_investment_id ON reminders(investment_id);

-- ============================================
-- Step 2: Add reminder configuration to investments
-- ============================================

-- Add explicit flag for auto-creating reminders (replaces magic word detection)
ALTER TABLE investments
ADD COLUMN IF NOT EXISTS auto_create_reminder BOOLEAN DEFAULT FALSE;

-- Add configurable reminder duration (replaces hardcoded 12 months)
ALTER TABLE investments
ADD COLUMN IF NOT EXISTS reminder_duration_months INTEGER DEFAULT 12;

-- ============================================
-- Step 3: Migrate existing data
-- ============================================

-- Link existing reminders to investments by matching title to investment name
-- This preserves existing relationships that were based on name matching
UPDATE reminders r
SET investment_id = i.id
FROM investments i
WHERE r.title = i.name
  AND r.user_id = i.user_id
  AND i.parent_investment_id IS NULL
  AND r.investment_id IS NULL
  AND r.is_recurring = true
  AND r.reminder_type = 'custom';

-- Set auto_create_reminder flag for investments that already have linked reminders
UPDATE investments i
SET auto_create_reminder = true
WHERE EXISTS (
  SELECT 1 FROM reminders r
  WHERE r.investment_id = i.id
)
AND i.parent_investment_id IS NULL;

-- ============================================
-- Verification queries (run manually to check)
-- ============================================

-- Check reminders with investment links:
-- SELECT r.id, r.title, r.investment_id, i.name as investment_name
-- FROM reminders r
-- LEFT JOIN investments i ON r.investment_id = i.id
-- WHERE r.investment_id IS NOT NULL;

-- Check investments with auto_create_reminder:
-- SELECT id, name, auto_create_reminder, reminder_duration_months
-- FROM investments
-- WHERE auto_create_reminder = true;

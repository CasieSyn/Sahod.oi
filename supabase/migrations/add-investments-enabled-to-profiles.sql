-- Per-user switch for the Investments feature. Run in the Supabase SQL editor.
--
-- true  (default): Investments menu and investment-linked data are shown.
-- false: the menu is hidden and investment-linked pay records and reminders
--        are left out of the dashboard, records, budget, expenses and
--        reminders pages. Nothing is deleted; turning it back on restores it.
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS investments_enabled BOOLEAN NOT NULL DEFAULT true;

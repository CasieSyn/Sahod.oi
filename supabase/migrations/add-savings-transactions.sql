-- Savings page: deposit / withdrawal history for savings goals, plus the
-- per-user on/off switch. Run this whole file in the Supabase SQL editor.
-- Needs savings_cards (add-savings-cards.sql) to exist. Safe to run twice.

-- ============================================
-- 1. On/off switch for the Savings menu
-- ============================================
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS savings_enabled BOOLEAN NOT NULL DEFAULT true;

-- ============================================
-- 2. History table: one row per deposit or withdrawal
-- ============================================
CREATE TABLE IF NOT EXISTS public.savings_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Deleting a goal deletes its history with it
  savings_card_id UUID NOT NULL REFERENCES public.savings_cards(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal')),
  -- Always positive; "type" says which direction the money moved
  amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  note TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.savings_transactions ENABLE ROW LEVEL SECURITY;

-- USING filters which rows a user can read/change/delete.
-- WITH CHECK validates rows being written, so nobody can insert a row
-- under another user's id.
DROP POLICY IF EXISTS "Users can manage own savings transactions" ON public.savings_transactions;
CREATE POLICY "Users can manage own savings transactions"
  ON public.savings_transactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_savings_transactions_card
  ON public.savings_transactions(savings_card_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_savings_transactions_user
  ON public.savings_transactions(user_id, date DESC);

-- ============================================
-- 3. Keep savings_cards.current_amount equal to the history
-- ============================================
-- After any change to the history, recompute the goal's balance as
-- (sum of deposits) - (sum of withdrawals). Doing it in the database means
-- the balance and the history cannot drift apart, whatever the app does.
CREATE OR REPLACE FUNCTION public.sync_savings_card_amount()
RETURNS TRIGGER AS $$
DECLARE
  card_ids UUID[];
  card_id UUID;
  new_total DECIMAL(12,2);
BEGIN
  -- Which goal(s) did this change touch? OLD exists for UPDATE/DELETE,
  -- NEW exists for INSERT/UPDATE.
  IF TG_OP = 'INSERT' THEN
    card_ids := ARRAY[NEW.savings_card_id];
  ELSIF TG_OP = 'DELETE' THEN
    card_ids := ARRAY[OLD.savings_card_id];
  ELSE
    card_ids := ARRAY[OLD.savings_card_id, NEW.savings_card_id];
  END IF;

  FOREACH card_id IN ARRAY card_ids LOOP
    -- Lock the goal row first. If two deposits arrive at the same moment,
    -- the second waits here until the first commits, then sums a history
    -- that includes it. Without the lock both could sum an old history
    -- and one deposit would be lost from the balance.
    PERFORM 1 FROM public.savings_cards WHERE id = card_id FOR UPDATE;

    -- Goal already gone (it is being deleted and this is the cascade)
    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    SELECT COALESCE(SUM(CASE WHEN type = 'deposit' THEN amount ELSE -amount END), 0)
    INTO new_total
    FROM public.savings_transactions
    WHERE savings_card_id = card_id;

    -- Raising an error cancels the whole statement, so the withdrawal
    -- (or the deleted deposit) that caused it is rolled back too.
    IF new_total < 0 THEN
      RAISE EXCEPTION 'Savings balance cannot go below zero'
        USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.savings_cards
    SET current_amount = new_total, updated_at = NOW()
    WHERE id = card_id;
  END LOOP;

  RETURN NULL; -- return value is ignored for AFTER triggers
END;
$$ LANGUAGE plpgsql SET search_path = '';

DROP TRIGGER IF EXISTS on_savings_transaction_change ON public.savings_transactions;
CREATE TRIGGER on_savings_transaction_change
  AFTER INSERT OR UPDATE OR DELETE ON public.savings_transactions
  FOR EACH ROW EXECUTE FUNCTION public.sync_savings_card_amount();

-- ============================================
-- 4. Backfill: existing goals keep their current amount
-- ============================================
-- Goals created before this change have a balance but no history. Give each
-- one an "Opening balance" deposit so the recomputed balance stays the same.
INSERT INTO public.savings_transactions (user_id, savings_card_id, type, amount, note, date)
SELECT c.user_id, c.id, 'deposit', c.current_amount, 'Opening balance', c.created_at::date
FROM public.savings_cards AS c
WHERE c.current_amount > 0
  AND NOT EXISTS (
    SELECT 1 FROM public.savings_transactions AS t WHERE t.savings_card_id = c.id
  );

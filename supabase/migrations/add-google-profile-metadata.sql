-- Copy the name and photo from Google (or any OAuth provider) into profiles
-- when a new user signs up. Run this in the Supabase SQL editor.
--
-- Before: create_profile_for_user() only inserted the id, so Google users
-- showed in the sidebar as their email with no photo.

-- 1. Replace the trigger function. The trigger on_auth_user_created_profile
--    already points at this function by name, so it does not need recreating.
CREATE OR REPLACE FUNCTION public.create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name'
    ),
    COALESCE(
      NEW.raw_user_meta_data->>'avatar_url',
      NEW.raw_user_meta_data->>'picture'
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- 2. Backfill users who signed up before this change (the trigger only runs
--    for new users). Only fills empty values, never overwrites a name or
--    photo the user already set in Settings.
UPDATE public.profiles AS p
SET
  full_name = COALESCE(
    p.full_name,
    u.raw_user_meta_data->>'full_name',
    u.raw_user_meta_data->>'name'
  ),
  avatar_url = COALESCE(
    p.avatar_url,
    u.raw_user_meta_data->>'avatar_url',
    u.raw_user_meta_data->>'picture'
  )
FROM auth.users AS u
WHERE u.id = p.id
  AND (p.full_name IS NULL OR p.avatar_url IS NULL);

-- Migration: Add Admin Invitations System and Last Sign-In Tracking
-- Description: Enables invitation-based admin creation and tracks last sign-in times

-- 1. Add last_sign_in_at column to admin_users table
ALTER TABLE admin_users
ADD COLUMN IF NOT EXISTS last_sign_in_at TIMESTAMP WITH TIME ZONE;

-- 2. Create admin_invitations table
CREATE TABLE IF NOT EXISTS admin_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('master_admin', 'admin')),
  token TEXT NOT NULL UNIQUE,
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')) DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_admin_invitations_token ON admin_invitations(token);
CREATE INDEX IF NOT EXISTS idx_admin_invitations_email ON admin_invitations(email);
CREATE INDEX IF NOT EXISTS idx_admin_invitations_status ON admin_invitations(status);

-- 3. Enable RLS on admin_invitations
ALTER TABLE admin_invitations ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for admin_invitations

-- Master admins can view all invitations
CREATE POLICY "Master admins can view all invitations"
  ON admin_invitations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

-- Master admins can insert invitations (handled by edge function)
CREATE POLICY "Master admins can create invitations"
  ON admin_invitations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

-- Master admins can update invitations (e.g., revoke)
CREATE POLICY "Master admins can update invitations"
  ON admin_invitations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

-- Master admins can delete invitations
CREATE POLICY "Master admins can delete invitations"
  ON admin_invitations FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid() AND role = 'master_admin'
    )
  );

-- 5. Create function to update last_sign_in_at
CREATE OR REPLACE FUNCTION update_admin_last_sign_in()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the admin_users table with the last sign in time from auth.users
  UPDATE admin_users
  SET last_sign_in_at = NEW.last_sign_in_at
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Create trigger on auth.users to update admin_users.last_sign_in_at
-- Note: This trigger runs on the auth.users table which requires SUPERUSER or specific permissions
-- If this fails, you'll need to run it in the Supabase SQL Editor with elevated permissions
DROP TRIGGER IF EXISTS on_auth_user_sign_in ON auth.users;
CREATE TRIGGER on_auth_user_sign_in
  AFTER UPDATE OF last_sign_in_at ON auth.users
  FOR EACH ROW
  WHEN (OLD.last_sign_in_at IS DISTINCT FROM NEW.last_sign_in_at)
  EXECUTE FUNCTION update_admin_last_sign_in();

-- 7. Backfill existing last_sign_in_at data
-- Update admin_users with current last_sign_in_at from auth.users
UPDATE admin_users au
SET last_sign_in_at = u.last_sign_in_at
FROM auth.users u
WHERE au.id = u.id
  AND u.last_sign_in_at IS NOT NULL;

-- 8. Create function to automatically expire old invitations
CREATE OR REPLACE FUNCTION expire_old_invitations()
RETURNS void AS $$
BEGIN
  UPDATE admin_invitations
  SET status = 'expired'
  WHERE status = 'pending'
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- You can optionally set up a cron job to run this periodically
-- For now, it will be called manually or via the app

COMMENT ON TABLE admin_invitations IS 'Stores pending and completed admin invitations';
COMMENT ON COLUMN admin_users.last_sign_in_at IS 'Tracks the last time this admin signed in (synced from auth.users)';
COMMENT ON FUNCTION update_admin_last_sign_in() IS 'Automatically updates admin_users.last_sign_in_at when user signs in';
COMMENT ON FUNCTION expire_old_invitations() IS 'Marks expired invitations as expired';

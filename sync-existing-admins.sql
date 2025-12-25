-- Sync existing auth.users to admin_users table
-- This script adds any auth users that are not yet in admin_users
-- Run this in Supabase SQL Editor if you manually created admin users before

-- Insert missing admin users from auth.users into admin_users
-- You'll need to manually specify which users should be admins
-- Replace the email addresses below with your actual admin emails

INSERT INTO admin_users (id, email, role, created_at)
SELECT
  u.id,
  u.email,
  'admin' as role,  -- Change to 'master_admin' if needed
  u.created_at
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM admin_users a WHERE a.id = u.id
)
-- Optionally filter by specific emails:
-- AND u.email IN ('admin1@example.com', 'admin2@example.com')
;

-- After running, you can update specific users to master_admin if needed:
-- UPDATE admin_users SET role = 'master_admin' WHERE email = 'youremail@purdue.edu';

# Admin Login System Setup Guide

## Overview
The admin system now supports:
- ✅ Secure password-based login
- ✅ Two admin roles: **Master Admin** and **Admin**
- ✅ Password reset via email
- ✅ Role-based access control
- ✅ Combined Ministries management page

## Admin Roles

### Master Admin
- Full access to everything
- Can add/remove other admins
- Can assign roles to new admins
- Has access to "Manage Admins" page

### Admin
- Can manage all content (ministries, events, resources, etc.)
- Cannot add/remove other admins
- Cannot access "Manage Admins" page

## Initial Setup

### Step 1: Run the Database Schema
Execute the schema file in your Supabase SQL Editor:

```bash
# The schema is in: supabase-schema.sql
```

This creates:
- `admin_users` table with role support
- All necessary RLS policies
- Proper indexes and triggers

### Step 2: Create the First Master Admin

**Option A: Via Supabase Dashboard**

1. Go to your Supabase project
2. Navigate to **Authentication** → **Users**
3. Click **"Add user"** → **"Create new user"**
4. Enter email and password
5. Click **"Create user"**
6. Copy the User ID from the created user
7. Go to **SQL Editor** and run:

```sql
INSERT INTO admin_users (id, email, role)
VALUES (
  'paste-user-id-here',
  'your-email@purdue.edu',
  'master_admin'
);
```

**Option B: Via SQL (if you have service role key)**

```sql
-- This requires Supabase service role key
-- Create auth user first through dashboard, then:
INSERT INTO admin_users (id, email, role)
SELECT id, email, 'master_admin'
FROM auth.users
WHERE email = 'your-email@purdue.edu';
```

### Step 3: Test Login

1. Go to: `https://your-domain.com/admin/login`
2. Enter your email and password
3. You should be redirected to the admin dashboard
4. Verify you can see "Manage Admins" in the sidebar

## Adding New Admins

Once you're logged in as a master admin:

1. Navigate to **Manage Admins** in the sidebar
2. Click **"Add New Admin"**
3. Enter the new admin's email
4. Select their role:
   - **Admin** - Regular admin access
   - **Master Admin** - Full access including managing other admins
5. Click **"Create Admin User"**

The system will:
- Create the user account with a random temporary password
- Add them to the `admin_users` table with the selected role
- Send them a password setup email
- The new admin clicks the link and sets their own password

## Password Reset Flow

### For New Admins
1. New admin receives password setup email
2. Clicks the link in the email
3. Sets their own secure password
4. Gets redirected to the dashboard

### For Existing Admins
Admins can change their password anytime:
1. Go to `/admin/change-password`
2. Enter current password
3. Enter new password (minimum 8 characters)
4. Confirm new password
5. Password is updated

## Security Features

### Row Level Security (RLS)
- Only authenticated users can access admin data
- Only master admins can insert/update/delete in `admin_users` table
- All admin operations are logged with `created_by` field

### Password Requirements
- Minimum 8 characters
- Must be different from current password
- Passwords are hashed by Supabase Auth

### Email Verification
- All admin accounts are auto-confirmed (email_confirm: true)
- Password reset emails are sent through Supabase Auth

## Admin Pages Structure

### Available to All Admins
- Dashboard
- Bible Requests
- Contact Messages
- Ambassador Applications
- **Ministries** (combined page with tabs):
  - All Ministries (view/edit/delete)
  - Pending Submissions (approve/reject)
- Events
- Parent Referrals
- Bible Inventory
- Email Templates
- Resources
- Notifications

### Master Admin Only
- Manage Admins

## Troubleshooting

### "Access Denied" Error
- Verify the user exists in both `auth.users` and `admin_users` tables
- Check that the user's role in `admin_users` matches their access needs

### Password Reset Email Not Sending
- Check your Supabase email settings
- Verify the redirect URL is correct in the password reset call
- Check spam folder

### Can't Login
- Verify email/password are correct
- Check user exists in `auth.users` table
- Verify user has entry in `admin_users` table
- Try password reset if needed

### Missing Admin Users
If the `admin_users` table is empty but you have users in `auth.users`:

```sql
-- Manually add existing auth users to admin_users
INSERT INTO admin_users (id, email, role)
SELECT id, email, 'admin'  -- or 'master_admin'
FROM auth.users
WHERE email = 'specific-email@purdue.edu';
```

## File Changes Summary

### New Files
- `/src/pages/admin/ChangePasswordPage.tsx` - Password change interface
- `/src/pages/admin/MinistriesPage.tsx` - Combined ministries management

### Modified Files
- `/supabase-schema.sql` - Added admin_users table and policies
- `/src/pages/admin/ManageAdminsPage.tsx` - Role-based access, email-based password setup
- `/src/components/admin/AdminLayout.tsx` - Role-based navigation
- `/src/App.tsx` - Added password change route, updated ministries route

### Routes
- `/admin/login` - Login page
- `/admin/change-password` - Password change/setup page
- `/admin/admins` - Manage admins (master admin only)
- `/admin/ministries` - Combined ministries page (both tabs)

## Next Steps

1. ✅ Run database migrations
2. ✅ Create first master admin
3. ✅ Test login
4. ✅ Add other admins as needed
5. ⏳ Set up markdown engine for resources (pending)
6. ⏳ Add markdown tutorial (pending)

---

**Questions?** Check the code comments in the files listed above for more details.

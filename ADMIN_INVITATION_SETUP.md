# Admin Invitation System - Setup Guide

## Overview

This guide explains how to set up the admin invitation system that allows non-technical users to invite new admins without requiring Supabase database access.

### Features

✅ **Email-based invitations** - Send invitation links via email
✅ **Self-service signup** - Invitees create their own passwords
✅ **Role-based access** - Assign Admin or Master Admin roles
✅ **Automatic expiration** - Invitations expire after 7 days
✅ **Last sign-in tracking** - Automatically track when admins last logged in
✅ **No database access needed** - Master admins can manage everything from the UI

---

## How It Works

### For Master Admins (Inviting New Admins)

1. Log in to `/admin/login`
2. Navigate to "Manage Admins" in the sidebar
3. Fill out the form with:
   - Email address of the new admin
   - Role (Admin or Master Admin)
4. Click "Send Invitation"
5. The invitee receives an email with a link valid for 7 days

### For Invitees (Accepting Invitation)

1. Receive invitation email
2. Click the link in the email
3. Enter the email address that received the invitation
4. Create a password (minimum 8 characters)
5. Confirm the password
6. Account is created and redirected to login

### Invitation States

- **Pending** - Invitation sent, not yet accepted
- **Accepted** - Admin created their account
- **Expired** - 7 days passed without acceptance
- **Revoked** - Master admin cancelled the invitation

---

## Installation Steps

### Step 1: Run Database Migration

Execute the migration SQL in your Supabase SQL Editor:

```bash
# File: migration-admin-invitations.sql
```

This creates:
- `admin_invitations` table
- `last_sign_in_at` column in `admin_users` table
- Automatic trigger to sync last sign-in times
- RLS policies for security

**To run:**
1. Go to Supabase Dashboard → SQL Editor
2. Create new query
3. Copy and paste the entire contents of `migration-admin-invitations.sql`
4. Click "Run"

### Step 2: Deploy Edge Functions

You need to deploy two Supabase Edge Functions:

#### Deploy create-admin-invitation function

```bash
supabase functions deploy create-admin-invitation
```

#### Deploy accept-admin-invitation function

```bash
supabase functions deploy accept-admin-invitation
```

**Required Environment Variables:**

These functions require the following environment variables in your Supabase project:

```bash
# Set in Supabase Dashboard → Edge Functions → Settings
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
RESEND_API_KEY=your-resend-api-key
PUBLIC_SITE_URL=https://purdueforchrist.org
```

**To set environment variables:**
1. Go to Supabase Dashboard
2. Navigate to Edge Functions → Settings
3. Add each variable under "Function Secrets"

### Step 3: Configure Email Service (Resend)

The system uses Resend to send invitation emails. You need to:

1. Create a Resend account at [resend.com](https://resend.com)
2. Add and verify your domain (e.g., `purdueforchrist.org`)
3. Create an API key
4. Add the API key to Supabase Edge Functions secrets (see Step 2)

**Email Configuration:**
- From address: `noreply@purdueforchrist.org`
- Subject: "You've been invited to join P4C Admin Team"
- Template: Built into the edge function

### Step 4: Create First Master Admin (Bootstrap)

Since the invitation system requires a master admin to send invitations, you need to create the first master admin manually:

**Option A: Via Supabase Dashboard (Recommended)**

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter email and password for the first master admin
4. Click "Create user"
5. Copy the User ID
6. Go to SQL Editor and run:

```sql
INSERT INTO admin_users (id, email, role)
VALUES (
  'paste-user-id-here',
  'your-email@purdue.edu',
  'master_admin'
);
```

**Option B: Via Supabase CLI (Advanced)**

```bash
# Requires service role key
supabase db execute --sql "
INSERT INTO auth.users (email, encrypted_password, email_confirmed_at)
VALUES ('your-email@purdue.edu', crypt('your-password', gen_salt('bf')), NOW())
RETURNING id;

INSERT INTO admin_users (id, email, role)
SELECT id, 'your-email@purdue.edu', 'master_admin'
FROM auth.users
WHERE email = 'your-email@purdue.edu';
"
```

### Step 5: Test the System

1. Log in as the master admin at `/admin/login`
2. Navigate to "Manage Admins"
3. Send a test invitation to yourself (different email)
4. Check the email inbox
5. Click the invitation link
6. Create the account
7. Verify you can log in with the new account

---

## File Structure

### New Files Created

```
supabase/
├── functions/
│   ├── create-admin-invitation/
│   │   └── index.ts              # Edge function to create invitations
│   └── accept-admin-invitation/
│       └── index.ts               # Edge function to accept invitations
src/
├── pages/
│   └── admin/
│       ├── ManageAdminsPage.tsx   # Updated with invitation UI
│       └── AcceptInvitePage.tsx   # New invitation acceptance page
└── lib/
    └── supabase.ts                # Exported supabaseUrl for edge functions
migration-admin-invitations.sql    # Database migration
ADMIN_INVITATION_SETUP.md          # This file
```

### Modified Files

- `src/pages/admin/ManageAdminsPage.tsx` - Added invitation system
- `src/lib/supabase.ts` - Exported `supabaseUrl`
- `src/App.tsx` - Added `/admin/accept-invite` route

---

## Troubleshooting

### Issue: Edge functions not working

**Check:**
1. Functions are deployed: `supabase functions list`
2. Environment variables are set in Supabase Dashboard
3. Service role key has correct permissions
4. Check function logs in Supabase Dashboard → Edge Functions → Logs

### Issue: Emails not sending

**Check:**
1. RESEND_API_KEY is set correctly
2. Domain is verified in Resend dashboard
3. From email address matches verified domain
4. Check Resend logs for delivery status

### Issue: "Invalid or expired invitation"

**Possible causes:**
1. Token has expired (>7 days old)
2. Email doesn't match the invitation email
3. Invitation was revoked
4. Token is incorrect/malformed

### Issue: Last sign-in not updating

**Check:**
1. Migration was run successfully
2. Trigger `on_auth_user_sign_in` exists on `auth.users` table
3. User has permission to execute trigger
4. Check Supabase logs for errors

### Issue: Can't deploy edge functions

**Solution:**
1. Install Supabase CLI: `npm install -g supabase`
2. Login: `supabase login`
3. Link project: `supabase link --project-ref your-project-ref`
4. Deploy: `supabase functions deploy function-name`

---

## Security Considerations

### What's Protected

✅ Only master admins can send invitations (enforced by RLS)
✅ Invitations expire after 7 days
✅ Passwords are hashed by Supabase Auth
✅ Service role key never exposed to client
✅ Tokens are UUIDs (non-guessable)

### Best Practices

1. **Revoke unused invitations** - Don't leave pending invitations open indefinitely
2. **Use strong passwords** - Enforce minimum 8 characters (configurable)
3. **Monitor invitation activity** - Check the pending invitations table regularly
4. **Limit master admins** - Only grant master admin to trusted individuals
5. **Verify email addresses** - Double-check before sending invitations

---

## Cost Considerations

### Supabase Edge Functions

- Free tier: 500,000 invocations/month
- Each invitation = 1 invocation
- Each acceptance = 1 invocation

### Resend Email Service

- Free tier: 100 emails/day, 3,000 emails/month
- Paid tier: $20/month for 50,000 emails

For typical admin management, the free tiers should be sufficient.

---

## Maintenance

### Cleaning Up Expired Invitations

Run this query periodically to clean up old invitations:

```sql
-- Mark expired invitations
UPDATE admin_invitations
SET status = 'expired'
WHERE status = 'pending'
  AND expires_at < NOW();

-- Optional: Delete very old invitations (>90 days)
DELETE FROM admin_invitations
WHERE created_at < NOW() - INTERVAL '90 days';
```

You can set up a cron job or pg_cron extension to run this automatically.

### Monitoring

Check these metrics regularly:
- Number of pending invitations
- Acceptance rate (accepted / sent)
- Time to acceptance
- Failed invitation attempts

---

## FAQ

### Q: Can non-master admins send invitations?

**A:** No, only master admins can send invitations. This is enforced by database RLS policies.

### Q: What happens if someone accepts an expired invitation?

**A:** The edge function will return an error and mark the invitation as expired. The user will need to request a new invitation.

### Q: Can I customize the invitation email?

**A:** Yes, edit the HTML template in `supabase/functions/create-admin-invitation/index.ts`.

### Q: Can invitees choose their own role?

**A:** No, the role is set by the master admin who sends the invitation.

### Q: What if I lose access to all master admin accounts?

**A:** You'll need to create a new master admin manually via the Supabase Dashboard (see Step 4).

### Q: Can I extend the 7-day expiration?

**A:** Yes, modify this line in `create-admin-invitation/index.ts`:
```typescript
expiresAt.setDate(expiresAt.getDate() + 7) // Change 7 to desired days
```

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Supabase Edge Function logs
3. Check browser console for errors
4. Verify all environment variables are set correctly

---

**Last Updated:** 2025-12-25
**Version:** 1.0.0

# Quick Start - Admin Invitation System

## TL;DR - 5 Steps to Deploy

### 1. Run Database Migration ⚡
```sql
-- In Supabase SQL Editor, run:
-- File: migration-admin-invitations.sql
```

### 2. Setup Resend Email 📧
1. Create account at [resend.com](https://resend.com)
2. Verify your domain
3. Get API key

### 3. Deploy Edge Functions 🚀
```bash
# Set environment variables in Supabase Dashboard first
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-admin-invitation
supabase functions deploy accept-admin-invitation
```

**Required Environment Variables** (Supabase Dashboard → Edge Functions → Settings):
```
SUPABASE_URL=your-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
RESEND_API_KEY=your-resend-key
PUBLIC_SITE_URL=https://purdueforchrist.org
```

### 4. Create First Master Admin 👤
```sql
-- In Supabase Dashboard:
-- 1. Authentication → Users → Add User (create with email/password)
-- 2. Copy the User ID
-- 3. SQL Editor → Run:

INSERT INTO admin_users (id, email, role)
VALUES ('PASTE-USER-ID-HERE', 'your-email@purdue.edu', 'master_admin');
```

### 5. Test It! ✅
1. Log in at `/admin/login`
2. Go to "Manage Admins"
3. Send yourself a test invitation
4. Accept it
5. Verify new admin can log in

---

## What You Get

✅ **Master admins can invite new admins from the UI** - No database access needed
✅ **Last sign-in tracking works** - Updates automatically
✅ **Secure invitation system** - Email-based, 7-day expiration
✅ **Self-service password creation** - Invitees set their own passwords

---

## For Non-Coders

### How to Invite a New Admin

1. Log in to admin dashboard
2. Click "Manage Admins" in sidebar
3. Enter their email and select role
4. Click "Send Invitation"
5. They'll receive an email with setup instructions

### Invitation Expires

Invitations expire after **7 days**. If someone doesn't accept in time, just send another one.

---

## Troubleshooting

### Edge functions not working?
- Check environment variables are set in Supabase Dashboard
- Verify functions are deployed: `supabase functions list`
- Check logs in Supabase Dashboard → Edge Functions → Logs

### Emails not sending?
- Verify domain in Resend dashboard
- Check RESEND_API_KEY is correct
- Verify from email matches verified domain

### Last sign-in showing "Never"?
- Run the migration SQL again
- Check trigger exists: `SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_sign_in';`
- Try logging out and back in

---

## File Locations

- **Database Migration:** `migration-admin-invitations.sql`
- **Edge Functions:** `supabase/functions/`
- **Setup Guide:** `ADMIN_INVITATION_SETUP.md`
- **Full Explanation:** `SOLUTION_SUMMARY.md`

---

**Ready to deploy?** Follow the 5 steps above or see [ADMIN_INVITATION_SETUP.md](ADMIN_INVITATION_SETUP.md) for detailed instructions.

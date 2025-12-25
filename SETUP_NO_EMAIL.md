# Admin Invitation System - Setup WITHOUT Email Service

## Quick Start (No Email Service Required)

Since you don't have an email service set up yet, you can still use the invitation system! The system will generate invitation links that you **manually send** to new admins.

---

## How It Works (Without Email)

1. **Master admin creates invitation** → System generates secure link
2. **Master admin copies the link** → Shows in success message
3. **Master admin sends link manually** → Via email, Slack, text, etc.
4. **Invitee clicks link** → Creates their account
5. **Done!** → New admin can log in

---

## Setup Steps

### Step 1: Run Database Migration ⚡

1. Go to Supabase Dashboard → SQL Editor
2. Create new query
3. Copy and paste the entire contents of `migration-admin-invitations.sql`
4. Click "Run"

This creates the `admin_invitations` table and fixes the last sign-in tracking.

### Step 2: Deploy Edge Functions 🚀

**Note:** On Windows, use `npx supabase` instead of installing globally.

```bash
# Login to Supabase (use npx on Windows)
npx supabase login

# Link to your project
npx supabase link --project-ref YOUR_PROJECT_REF

# Deploy the no-email version
npx supabase functions deploy create-admin-invitation-no-email

# Deploy the accept invitation function
npx supabase functions deploy accept-admin-invitation
```

**If you see "npm install -g supabase" errors on Windows:**
- Use `npx supabase` instead (as shown above)
- OR install via Scoop: `scoop install supabase`
- OR install via Chocolatey: `choco install supabase`

### Step 3: Set Environment Variables

In Supabase Dashboard → Edge Functions → Settings, add:

```
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PUBLIC_SITE_URL=https://purdueforchrist.org
```

**Note:** You do NOT need `RESEND_API_KEY` for this version!

### Step 4: Update Frontend Code

In `src/pages/admin/ManageAdminsPage.tsx`, find line 134 and change:

**FROM:**
```typescript
const response = await fetch(`${supabaseUrl}/functions/v1/create-admin-invitation`, {
```

**TO:**
```typescript
const response = await fetch(`${supabaseUrl}/functions/v1/create-admin-invitation-no-email`, {
```

### Step 5: Create First Master Admin

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter email and password
4. Click "Create user"
5. Copy the User ID
6. Go to SQL Editor and run:

```sql
INSERT INTO admin_users (id, email, role)
VALUES ('PASTE-USER-ID-HERE', 'your-email@purdue.edu', 'master_admin');
```

### Step 6: Test It!

1. Log in at `/admin/login`
2. Go to "Manage Admins"
3. Create a test invitation
4. **Copy the invitation URL from the success message**
5. Paste it in a new browser window (or send to someone)
6. Accept the invitation
7. Verify new admin can log in

---

## Usage (Without Email)

### Creating Invitations

1. Go to "Manage Admins"
2. Fill in email and role
3. Click "Send Invitation"
4. **Copy the long URL from the green success message**
5. Send it to the new admin via:
   - Email (manually)
   - Slack/Teams message
   - Text message
   - Any other method

### Example Success Message

You'll see something like this:

```
Invitation created! Copy this link and send it to admin@purdue.edu:

https://purdueforchrist.org/admin/accept-invite?token=abc123-def456-ghi789

(Email service not configured - you need to send this link manually)
```

Just copy the URL and send it to them!

---

## What the Invitee Sees

When they click the link:

1. Opens a page titled "Accept Admin Invitation"
2. They enter their email (must match the invitation email)
3. They create a password (8+ characters)
4. They confirm the password
5. Click "Create Admin Account"
6. Account is created!
7. They're redirected to login

---

## Benefits of This Approach

✅ **No email service needed** - Works immediately
✅ **Same security** - Tokens still expire after 7 days
✅ **Flexible** - Send links however you want
✅ **Free** - No email costs
✅ **Last sign-in tracking works** - Automatically updates

---

## Limitations

⚠️ **Manual work** - You have to copy/paste the link
⚠️ **Could forget** - Easy to forget to send the link
⚠️ **Less professional** - No fancy email template

---

## Upgrading to Automatic Emails Later

When you're ready to set up automatic emails:

1. Set up Resend account (see `RESEND_GMAIL_SETUP.md`)
2. Add `RESEND_API_KEY` to environment variables
3. Deploy the original `create-admin-invitation` function
4. Update the function name back in ManageAdminsPage.tsx
5. Done! Emails will send automatically

---

## Troubleshooting

### "Function not found"
- Make sure you deployed `create-admin-invitation-no-email`
- Check the function name matches in the code

### Invitation link doesn't work
- Check it hasn't expired (7 days)
- Make sure the email entered matches exactly
- Check the token wasn't corrupted when copying

### Last sign-in still shows "Never"
- Log out and log back in
- Check the migration ran successfully
- Verify trigger exists in database

---

## Cron Job (Optional - See Below)

The migration file mentions a cron job to clean up old invitations. **You don't need this to get started!** This is just for maintenance.

### What the Cron Job Does

Automatically marks invitations as "expired" after 7 days passes. This keeps your database clean.

### Do You Need It?

**No!** The system works fine without it. Invitations will still expire when someone tries to use them, they just won't be automatically marked as expired in the database.

### How to Set It Up (Optional)

1. Install pg_cron extension in Supabase
2. Create a schedule to run daily:

```sql
SELECT cron.schedule(
  'expire-old-invitations',
  '0 0 * * *',  -- Run at midnight daily
  $$SELECT expire_old_invitations()$$
);
```

But again, **you don't need this to use the system!**

---

## Quick Reference

**Create invitation:**
```
Admin Dashboard → Manage Admins → Fill form → Send Invitation
```

**Copy link:**
```
Green success message → Copy the long URL
```

**Send to invitee:**
```
Paste URL in email/Slack/text → Send
```

**Accept invitation:**
```
Click link → Enter email → Create password → Done!
```

---

**Need Help?** Check the main setup guide: `ADMIN_INVITATION_SETUP.md`

# Email Setup for Admin Invitations

The admin invitation system now supports automatic email sending using [Resend](https://resend.com/), a modern email API service.

## Features

✅ **Automatic Email Sending**: When you create an admin invitation, an email is automatically sent to the invitee
✅ **Fallback Mode**: If email isn't configured, you'll get the invitation URL to send manually
✅ **Beautiful Email Template**: Professional, branded email with gold gradient header matching P4C branding
✅ **Clear Call-to-Action**: Big "Accept Invitation" button with fallback link
✅ **Expiration Notice**: Shows when the invitation expires (7 days)

## Setup Instructions

### Step 1: Create a Resend Account

1. Go to [resend.com](https://resend.com/)
2. Sign up for a free account (100 emails/day free forever)
3. Verify your email address

### Step 2: Get Your API Key

1. In the Resend dashboard, go to **API Keys**
2. Click **Create API Key**
3. Give it a name like "P4C Admin Invitations"
4. Select **Full Access** (or at minimum **Sending access**)
5. Copy the API key (starts with `re_...`)

### Step 3: Add Domain (Recommended for Production)

**Option A: Use Your Own Domain** (Recommended)
1. In Resend dashboard, go to **Domains**
2. Click **Add Domain**
3. Enter your domain: `purdueforchrist.org`
4. Add the DNS records shown to your domain provider
5. Wait for verification (usually a few minutes)

**Option B: Use Resend's Test Domain** (Testing Only)
- Skip domain setup for now
- Emails will be sent from `onboarding@resend.dev`
- Only works for sending to your verified email addresses

### Step 4: Configure Supabase Environment Variables

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to **Project Settings** → **Edge Functions**
3. Scroll down to **Secrets**
4. Add the following secrets:

   ```
   RESEND_API_KEY = re_your_api_key_here
   EMAIL_FROM = Purdue for Christ Admin <admin@purdueforchrist.org>
   PUBLIC_SITE_URL = https://purdueforchrist.org
   ```

   **Important Notes**:
   - `RESEND_API_KEY`: Your API key from Step 2
   - `EMAIL_FROM`: Must use a verified domain or `onboarding@resend.dev` for testing
   - `PUBLIC_SITE_URL`: Your production website URL (already set if you have it)

5. Click **Save** or **Add new secret** for each one

### Step 5: Test the Email System

1. Log into your admin dashboard: [https://purdueforchrist.org/admin/login](https://purdueforchrist.org/admin/login)
2. Go to **Manage Admins**
3. Create a new invitation with your email address
4. Check your inbox for the invitation email

**Expected Results**:
- ✅ Success message: "Invitation sent to email@example.com"
- ✅ Email arrives within 1-2 minutes
- ✅ Email has gold gradient header with P4C branding
- ✅ "Accept Invitation" button works

## Email Template Preview

The email includes:
- **Header**: Gold gradient banner with "Purdue for Christ" branding
- **Body**:
  - Personalized greeting
  - Role information (Admin or Master Admin)
  - Big "Accept Invitation" button
  - Fallback link for copying
  - Expiration date
  - Security notice
- **Footer**: P4C Admin System signature

## Troubleshooting

### Email Not Sending

**Check 1: API Key Configuration**
```bash
# Verify the secret is set in Supabase
# Go to: Supabase Dashboard → Edge Functions → Secrets
# Ensure RESEND_API_KEY exists
```

**Check 2: Domain Verification**
- If using a custom domain, ensure DNS records are verified in Resend dashboard
- For testing, use `onboarding@resend.dev` in the `EMAIL_FROM` variable

**Check 3: Edge Function Logs**
1. Go to Supabase Dashboard → Edge Functions
2. Click on `create-admin-invitation-no-email`
3. View logs to see error messages

### Common Errors

**Error: "Email sending failed: Invalid from address"**
- Solution: Use a verified domain or `onboarding@resend.dev`
- Update `EMAIL_FROM` in Supabase secrets

**Error: "Email sending failed: API key not found"**
- Solution: Check that `RESEND_API_KEY` is set correctly in Supabase secrets
- Make sure the API key starts with `re_`

**Fallback Mode Activated**
- If `RESEND_API_KEY` is not set, the system automatically falls back to manual mode
- You'll see: "Email service not configured. Please copy and send this URL manually."
- This is intentional behavior - the system works with or without email configured

## Production Checklist

Before going live with email sending:

- [ ] Resend account created and email verified
- [ ] API key generated and saved securely
- [ ] Domain added and DNS records verified in Resend
- [ ] `RESEND_API_KEY` added to Supabase secrets
- [ ] `EMAIL_FROM` set to your verified domain email
- [ ] `PUBLIC_SITE_URL` points to production URL
- [ ] Test invitation sent successfully
- [ ] Email received and invitation link works

## Cost Information

**Resend Pricing**:
- **Free**: 100 emails/day, 3,000 emails/month
- **Pro**: $20/month for 50,000 emails
- **Enterprise**: Custom pricing

For a small admin team, the free tier should be more than sufficient!

## Need Help?

If you encounter issues:
1. Check Supabase Edge Function logs
2. Check Resend dashboard for delivery status
3. Verify all environment variables are set correctly
4. Test with `onboarding@resend.dev` in `EMAIL_FROM` first

---

**Note**: The invitation system works with or without email configured. If email isn't set up, you'll simply get the invitation URL to share manually - no functionality is lost!

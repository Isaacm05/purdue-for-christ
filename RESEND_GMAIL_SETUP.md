# Setting Up Resend with Gmail (purdueforchrist@gmail.com)

## ⚠️ Important: Gmail Cannot Be Used Directly with Resend

**Resend does NOT support sending from @gmail.com addresses.** You cannot use `purdueforchrist@gmail.com` as the "from" address with Resend.

## Solution Options

### Option 1: Use a Custom Domain (Recommended)

If you own `purdueforchrist.org` or similar:

1. **Add your domain to Resend:**
   - Go to [Resend Dashboard](https://resend.com/domains)
   - Click "Add Domain"
   - Enter your domain (e.g., `purdueforchrist.org`)
   - Follow DNS verification steps (add TXT, MX, CNAME records to your domain registrar)

2. **Verify domain ownership:**
   - Add the DNS records provided by Resend to your domain registrar
   - Wait for verification (can take a few hours)

3. **Update your environment variables:**
   ```env
   VITE_FROM_EMAIL=P4C <noreply@purdueforchrist.org>
   VITE_RESEND_API_KEY=re_your_api_key_here
   ```

4. **Benefits:**
   - Professional appearance
   - Better deliverability
   - No Gmail restrictions
   - Full control

### Option 2: Use Resend's Onboarding Domain (Testing Only)

For development/testing, Resend provides `onboarding@resend.dev`:

1. **Update environment variables:**
   ```env
   VITE_FROM_EMAIL=P4C <onboarding@resend.dev>
   VITE_RESEND_API_KEY=re_your_api_key_here
   ```

2. **Limitations:**
   - Can only send to your own verified email
   - Not suitable for production
   - Recipients will see "onboarding@resend.dev"    as sender

### Option 3: Use Gmail SMTP Directly (Alternative to Resend)

If you must use `purdueforchrist@gmail.com`, you'll need to switch from Resend to Gmail's SMTP:

1. **Enable 2-Step Verification on Gmail:**
   - Go to Google Account settings
   - Security → 2-Step Verification → Turn On

2. **Generate App Password:**
   - Google Account → Security → App Passwords
   - Select "Mail" and "Other (Custom name)"
   - Name it "P4C Website"
   - Copy the 16-character password

3. **Update your email service** to use Nodemailer with Gmail SMTP instead of Resend
   - This requires backend implementation (can't be done client-side)

## Recommended Approach for P4C

**Best solution:** Get a custom domain like `purdueforchrist.org` and use Option 1.

### Steps to get a custom domain:

1. **Purchase a domain** ($10-15/year):
   - Namecheap, Google Domains, or Cloudflare Registrar
   - Suggested: `purdueforchrist.org`

2. **Add to Resend:**
   - Follow Option 1 steps above

3. **Configure DNS:**
   - Add Resend's DNS records to your domain registrar
   - Wait for verification

4. **Update code:**
   - Change `VITE_FROM_EMAIL` to use your new domain
   - Emails will look professional: `noreply@purdueforchrist.org`

## Current Code Configuration

The code expects these environment variables in `.env`:

```env
VITE_RESEND_API_KEY=re_your_api_key_here
VITE_FROM_EMAIL=P4C <noreply@purdueforchrist.org>
```

**Location:** `src/utils/emailService.ts`

## Getting a Resend API Key

1. Go to [Resend](https://resend.com)
2. Sign up for a free account
3. Go to API Keys section
4. Create a new API key
5. Copy the key (starts with `re_`)
6. Add to your `.env` file

## Testing Email Configuration

After setup, test by:

1. Submitting a contact form on your website
2. Checking Resend dashboard for sent emails
3. Verifying recipients receive the email
4. Checking spam folder if not received

## Troubleshooting

### "Domain not verified"
- Wait a few hours after adding DNS records
- Check DNS records are correct in your domain registrar
- Use DNS checker tools to verify propagation

### "Invalid from address"
- Make sure you're not using @gmail.com
- Verify domain is added and verified in Resend
- Check VITE_FROM_EMAIL matches verified domain

### Emails going to spam
- Complete domain verification including DKIM, SPF
- Avoid spam trigger words in templates
- Warm up your domain by sending gradually
- Add unsubscribe links to emails

## Need Help?

- [Resend Documentation](https://resend.com/docs)
- [Resend Domain Setup](https://resend.com/docs/dashboard/domains/introduction)
- [DNS Configuration Guide](https://resend.com/docs/dashboard/domains/dns-records)

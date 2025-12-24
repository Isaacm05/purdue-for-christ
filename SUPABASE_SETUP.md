# Supabase Setup Guide for P4C Website

This guide will help you set up Supabase for the Purdue for Christ website.

## Prerequisites

- A Supabase account (sign up at https://supabase.com)
- Node.js installed on your machine

## Step 1: Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Fill in the project details:
   - Name: `purdue-for-christ` (or your preferred name)
   - Database Password: Choose a strong password (save this securely!)
   - Region: Choose the closest region to your users (US East for Purdue)
4. Click "Create new project"
5. Wait for the project to finish setting up (this takes a few minutes)

## Step 2: Run the Database Schema

1. In your Supabase project dashboard, click on the "SQL Editor" tab in the left sidebar
2. Click "New Query"
3. Copy the entire contents of `supabase-schema.sql` from this repository
4. Paste it into the SQL editor
5. Click "Run" to execute the schema
6. You should see a success message confirming all tables were created

## Step 3: Get Your API Keys

1. In your Supabase project dashboard, click on the "Settings" icon (gear) in the left sidebar
2. Click on "API" under Project Settings
3. You'll see two important values:
   - **Project URL**: This is your `VITE_SUPABASE_URL`
   - **anon public key**: This is your `VITE_SUPABASE_ANON_KEY`
4. Copy both of these values

## Step 4: Set Up Environment Variables

1. In the root of this project, create a file called `.env`
2. Add the following content, replacing the values with your actual keys:

```
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

3. Save the file
4. **IMPORTANT**: Never commit the `.env` file to git. It's already in `.gitignore`

## Step 5: Verify the Setup

1. Start your development server: `npm run dev`
2. The app should now connect to Supabase (check browser console for any connection errors)

## Step 6: Set Up Authentication (For Admin Dashboard)

1. In Supabase dashboard, click "Authentication" in the left sidebar
2. Click "Providers"
3. Enable "Email" provider
4. Configure email templates (optional but recommended):
   - Go to "Email Templates"
   - Customize the "Confirm signup" and "Magic Link" templates with P4C branding

### Creating Admin Users

1. Go to "Authentication" > "Users"
2. Click "Add user" > "Create new user"
3. Enter admin email and password
4. Mark "Auto Confirm User" to bypass email confirmation
5. Click "Create user"

### Future: Role-Based Access Control

For now, any authenticated user has admin access. In the future, you can:
1. Add a `roles` table with user roles
2. Create a `user_roles` junction table
3. Update RLS policies to check user roles
4. Add role checks in the admin dashboard

## Database Tables Overview

The schema creates the following tables:

- **ministries**: Approved ministries and churches
- **events**: Calendar events
- **resources**: CMS content for resources page
- **ambassador_applications**: Applications to become ambassadors
- **contact_submissions**: Contact form submissions
- **free_bible_requests**: Bible request form submissions
- **bible_inventory**: Track Bible stock
- **ministry_submissions**: Public ministry submission forms (pending approval)

## Security Features

- Row Level Security (RLS) is enabled on all tables
- Public users can:
  - Read approved ministries
  - Read all events and resources
  - Submit forms (ambassador apps, contact, Bible requests, ministry submissions)
- Authenticated users (admins) can:
  - Full CRUD access to all tables
  - Approve/reject submissions
  - Manage inventory

## Deployment to Vercel

1. In your Vercel project settings, go to "Environment Variables"
2. Add both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
3. Redeploy your project for changes to take effect

## Troubleshooting

### "Failed to fetch" errors
- Check that your environment variables are set correctly
- Verify the Supabase project is running (check dashboard)
- Check browser console for CORS errors

### Authentication errors
- Make sure you've enabled email authentication in Supabase
- Check that RLS policies are correctly configured
- Verify user was created successfully in Authentication > Users

### Form submissions not working
- Check RLS policies allow INSERT for anonymous users
- Verify the table structure matches your TypeScript types
- Check browser network tab for API errors

## Next Steps

1. Connect forms to database (see implementation in form components)
2. Build admin dashboard for managing content
3. Set up email notifications for form submissions
4. Implement proper role-based access control for admins

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

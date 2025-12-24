# P4C Admin Dashboard - Complete Setup Guide

## 🎯 Overview

Your P4C website now has a **fully functional admin dashboard** to manage:
- Bible requests
- Contact form messages
- Ambassador applications
- Bible inventory
- And more (coming soon: ministries, events, resources)

## 📋 Prerequisites

Before you can use the admin dashboard, you **MUST** set up Supabase. The admin features will NOT work without it.

---

## 🚀 Step-by-Step Setup Process

### Step 1: Set Up Supabase (Required)

#### 1.1 Create a Supabase Account
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with GitHub or email

#### 1.2 Create a New Project
1. Click "New Project"
2. Fill in:
   - **Name**: `purdue-for-christ` (or your choice)
   - **Database Password**: Create a strong password (SAVE THIS!)
   - **Region**: US East (closest to Purdue)
3. Click "Create new project"
4. Wait 2-3 minutes for setup to complete

#### 1.3 Run the Database Schema
1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Open the file `supabase-schema.sql` from your project
4. Copy ALL the content
5. Paste it into the SQL editor
6. Click **"Run"** (or press Ctrl/Cmd + Enter)
7. You should see "Success. No rows returned"

#### 1.4 Get Your API Keys
1. Click **"Settings"** (gear icon) in the left sidebar
2. Click **"API"** under Project Settings
3. You'll see two important values:
   - **Project URL** (e.g., `https://abc123.supabase.co`)
   - **anon public** key (a long string starting with `eyJ...`)
4. **COPY BOTH OF THESE** - you'll need them next

---

### Step 2: Configure Environment Variables

#### 2.1 For Local Development
1. In your project folder, edit the `.env` file
2. Replace the placeholder values:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Save the file

#### 2.2 For Vercel (Production)
1. Go to https://vercel.com/dashboard
2. Click on your project (`p4c`)
3. Go to **Settings** → **Environment Variables**
4. Add two variables:
   - Name: `VITE_SUPABASE_URL` → Value: (your Supabase URL)
   - Name: `VITE_SUPABASE_ANON_KEY` → Value: (your anon key)
5. Click **Save**
6. **Important**: Redeploy your project for changes to take effect
   - Go to **Deployments**
   - Click the three dots on the latest deployment
   - Click **Redeploy**

---

### Step 3: Create Your First Admin User

#### 3.1 Create Admin Account in Supabase
1. In Supabase dashboard, click **"Authentication"** in the left sidebar
2. Click **"Users"** tab
3. Click **"Add user"** → **"Create new user"**
4. Fill in:
   - **Email**: Your admin email (e.g., `admin@purdue.edu`)
   - **Password**: Create a strong password
   - **Auto Confirm User**: ✅ CHECK THIS BOX
5. Click **"Create user"**

You now have an admin account!

---

### Step 4: Access the Admin Dashboard

#### 4.1 Login
1. Go to your website: `https://p4c-eight.vercel.app/admin/login`
2. Enter the email and password you just created
3. Click **"Sign In"**

#### 4.2 You're In!
You should now see the admin dashboard with:
- Overview stats
- Navigation sidebar
- Quick actions

---

## 📚 Admin Dashboard Features

### Currently Available:

#### 1. **Bible Requests** (`/admin/bible-requests`)
- View all free Bible requests
- Mark as fulfilled/pending
- See contact information
- Filter by status

#### 2. **Contact Messages** (`/admin/contact`)
- View all contact form submissions
- Mark as read/unread
- Reply via email
- Full message details

#### 3. **Ambassador Applications** (`/admin/ambassadors`)
- Review applications
- Approve/reject candidates
- View detailed information
- Contact applicants

#### 4. **Bible Inventory** (`/admin/inventory`)
- Track total Bibles
- Track available vs. distributed
- Update counts easily
- See last update info

#### 5. **Dashboard** (`/admin/dashboard`)
- Overview of all stats
- Quick access to sections
- Real-time counts

---

## 🔒 Security & Permissions

### Row Level Security (RLS)
Your database is protected with RLS policies:

- **Public users** can:
  - Submit forms (Bible requests, contact, ambassadors)
  - View approved ministries/events
  - Read resources

- **Authenticated users** (admins) can:
  - View all submissions
  - Update statuses
  - Manage inventory
  - Full CRUD access

### Adding More Admins
To add another admin:
1. Go to Supabase → Authentication → Users
2. Click "Add user" → "Create new user"
3. Enter their email and password
4. Check "Auto Confirm User"
5. Click "Create user"

They can now log in at `/admin/login`

---

## 🔄 The Complete User Flow

### For Students (Public):

1. **Visit website** → https://p4c-eight.vercel.app
2. **Submit a form** (e.g., request a Bible)
3. **Form saves to Supabase** automatically
4. **Confirmation shown** on screen
5. **Admin gets notified** (coming soon)

### For Admins:

1. **Login** → https://p4c-eight.vercel.app/admin/login
2. **View submissions** in real-time
3. **Take action** (approve, mark as fulfilled, etc.)
4. **Contact submitters** directly via email
5. **Track everything** in one place

---

## ✅ Testing Checklist

After setup, test these:

1. ✅ Submit a Bible request form → Check it appears in admin
2. ✅ Submit a contact form → Check it appears in admin
3. ✅ Apply to be an ambassador → Check it appears in admin
4. ✅ Login to admin → Verify authentication works
5. ✅ Update inventory → Verify counts update
6. ✅ Mark requests as fulfilled → Verify status changes

---

## 🐛 Troubleshooting

### Forms not saving?
- Check environment variables are set correctly
- Verify Supabase schema was run successfully
- Check browser console for errors

### Can't login to admin?
- Verify user was created in Supabase Auth
- Check "Auto Confirm User" was checked
- Try password reset in Supabase dashboard

### "Failed to fetch" errors?
- Check Supabase project is running
- Verify API keys are correct
- Check CORS settings in Supabase (should allow your domain)

### Data not appearing?
- Check RLS policies are enabled
- Verify you're logged in as admin
- Check browser network tab for API errors

---

## 🎓 Coming Soon

Additional admin features being built:
- Ministry submissions approval workflow
- Event management (add/edit/delete)
- Resources CMS (manage content)
- Email notifications on form submissions
- Dynamic ministry filters from database
- Export data to CSV
- Analytics and reporting

---

## 📞 Support

If you get stuck:
1. Check the `SUPABASE_SETUP.md` file for detailed database info
2. Review Supabase dashboard logs
3. Check browser console for error messages
4. Verify all environment variables are set

---

## 🎉 You're All Set!

Your admin dashboard is now fully operational. You can:
- ✅ Manage Bible requests
- ✅ View and respond to messages
- ✅ Review ambassador applications
- ✅ Track Bible inventory
- ✅ Access everything from anywhere

**Admin Login**: https://p4c-eight.vercel.app/admin/login

**Pro tip**: Bookmark the admin login page for quick access!

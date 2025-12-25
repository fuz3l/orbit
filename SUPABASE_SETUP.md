# Supabase Setup Guide for DayOne

## Quick Setup Steps

### 1. Create Supabase Project
1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Fill in project details:
   - Name: `dayone-app` (or any name)
   - Database Password: **Save this password!**
   - Region: Choose closest to you
   - Plan: Free tier works fine
4. Wait 1-2 minutes for project to be created

### 2. Get API Credentials
1. In your project dashboard, click **Settings** (gear icon) → **API**
2. Copy these two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public key** (long string under "Project API keys")

### 3. Update .env File
Open `.env` file in project root and replace:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run Database Schema
1. In Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click **New query**
3. Open `supabase-schema.sql` file from this project
4. Copy ALL contents and paste into SQL Editor
5. Click **Run** (or Cmd/Ctrl + Enter)
6. You should see "Success" message

### 5. Enable Phone Auth (Optional)
1. Go to **Authentication** → **Providers**
2. Enable **Phone** provider
3. For development, Supabase provides test credentials
4. For production, you'll need Twilio account

### 6. Restart Dev Server
After updating `.env`:
```bash
# Stop current server (Ctrl+C)
npm run dev
```

## What Gets Created

The schema creates these tables:
- `businesses` - Business setup info
- `daily_priorities` - Daily tasks (max 3 per day)
- `follow_ups` - Customer follow-ups
- `customers` - Customer database
- `pending_payments` - Cash flow tracking
- `marketing_actions` - Daily marketing suggestions
- `marketing_campaigns` - Marketing goals

All tables have **Row Level Security (RLS)** enabled, so users can only see their own data.

## Testing

1. Start the app: `npm run dev`
2. Go to http://localhost:5173
3. Click "Sign up" on login page
4. Create an account with email/password
5. Complete the quick setup form
6. You should see the Home page with priorities!

## Troubleshooting

**"Missing Supabase credentials" warning:**
- Make sure `.env` file exists in project root
- Check that variable names start with `VITE_`
- Restart dev server after creating/updating `.env`

**Database errors:**
- Make sure you ran the entire `supabase-schema.sql` file
- Check SQL Editor for any error messages
- Verify RLS policies were created

**Auth not working:**
- Check that email provider is enabled (enabled by default)
- For phone auth, enable Phone provider in Authentication settings

## Security Notes

- The `anon` key is safe to use in frontend (it's public)
- RLS policies ensure data isolation between users
- Never commit `.env` file to git (it's in .gitignore)


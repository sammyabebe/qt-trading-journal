# QT Trading Journal - Setup Instructions

Professional trading journal for tracking and analyzing your trades with advanced analytics, MT5 integration, and real-time performance metrics.

## 📋 Table of Contents
- [Prerequisites](#prerequisites)
- [Step 1: Project Setup](#step-1-project-setup)
- [Step 2: Database Setup](#step-2-database-setup)
- [Step 3: Environment Variables](#step-3-environment-variables)
- [Step 4: Run Development Server](#step-4-run-development-server)
- [Step 5: Deploy to Vercel](#step-5-deploy-to-vercel)
- [Features Overview](#features-overview)
- [Database Tables](#database-tables)

---

## Prerequisites

Before starting, ensure you have:

- **Node.js 18+** installed
- **npm** or **yarn** package manager
- **Supabase account** (free tier available at [supabase.com](https://supabase.com))
- **Vercel Blob** integration for file storage
- **GitHub account** for version control

---

## Step 1: Project Setup

### 1.1 Clone or Download the Project

```bash
# If cloning from GitHub
git clone https://github.com/YOUR_USERNAME/v0-trading-journal-web-app.git
cd v0-trading-journal-web-app

# Or download the ZIP from v0 and extract it
cd v0-trading-journal-web-app
```

### 1.2 Install Dependencies

```bash
npm install
# or
yarn install
```

---

## Step 2: Database Setup

### 2.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in project details:
   - **Name:** `qt-trading-journal`
   - **Database Password:** Create a strong password
   - **Region:** Select closest to you
4. Click **"Create new project"** and wait for setup (5-10 minutes)

### 2.2 Run Database Migrations

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Copy and paste each SQL script in order:

**Run these in sequence:**

```
1. scripts/001_create_tables.sql
2. scripts/002_create_profile_trigger.sql
3. scripts/003_seed_demo_data.sql
4. scripts/004_add_trade_fields.sql
5. scripts/005_create_support_messages.sql
6. scripts/006_add_admin_role.sql
7. scripts/007_comprehensive_upgrades.sql
8. scripts/008_add_admin_response_column.sql
9. scripts/010_mt5_integration.sql
10. scripts/011_update_status_constraint.sql
11. scripts/012_update_side_constraint.sql
12. scripts/013_add_journal_attachments.sql
13. scripts/014_add_psychology_entry_type.sql
```

**For each script:**
- Open the SQL file from your project folder
- Paste the entire content into a new Supabase SQL query
- Click **"Run"** and wait for completion
- Verify no errors appear

### 2.3 Get Your Database Credentials

From Supabase dashboard:
1. Go to **Settings → API**
2. Note down:
   - `Project URL` (your_project.supabase.co)
   - `Anon Key` (public key)
   - `Service Role Key` (secret key)

---

## Step 3: Environment Variables

### 3.1 Create `.env.local` File

In your project root, create `.env.local`:

```bash
touch .env.local
```

### 3.2 Add Environment Variables

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Vercel Blob (for file uploads)
BLOB_READ_WRITE_TOKEN=your_blob_token

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3.3 Get Vercel Blob Token (Optional - for file uploads)

1. If deploying to Vercel, set up Blob integration in Vercel dashboard
2. Copy the `BLOB_READ_WRITE_TOKEN` from environment variables
3. Add to `.env.local`

**Note:** File upload will work with demo mode without Blob token

---

## Step 4: Run Development Server

### 4.1 Start Development Server

```bash
npm run dev
# or
yarn dev
```

The app will start at `http://localhost:3000`

### 4.2 Verify Everything Works

1. Open http://localhost:3000 in your browser
2. You should see the landing page
3. Click **"Sign Up"** to create a test account
4. Verify the dashboard loads with demo data
5. Test key features:
   - Add a new trade
   - Create a journal entry
   - Check analytics page
   - Test calendar view

---

## Step 5: Deploy to Vercel

### 5.1 Push to GitHub

```bash
git add .
git commit -m "Initial QT Trading Journal setup"
git push origin main
```

### 5.2 Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"New Project"**
3. Select your GitHub repository
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `BLOB_READ_WRITE_TOKEN`
5. Click **"Deploy"**

Your app will be live at `your-project.vercel.app`

---

## Features Overview

### 📊 Dashboard
- Real-time trading statistics
- Equity curve visualization
- Win rate metrics
- Today's performance card
- Recent trades feed
- Trading calendar with profit/loss highlights

### 💹 Trades Management
- Add, edit, delete trades
- Track entry/exit prices, PnL
- Filter by account, symbol, status
- Bulk operations
- Trade details view with setup analysis
- MT5 integration for automated import

### 📝 Trading Journal
- Create journal entries (High Probability Setups, Market Analysis, Lessons Learned, Psychology)
- Attach images, files, YouTube videos
- Link entries to trades
- Tag system for organization
- Full-text search

### 📈 Advanced Analytics
- Monthly performance breakdown
- Setup performance analysis
- Win/loss streak tracking
- Hourly performance patterns
- Drawdown analysis
- Statistical insights

### 🏦 Account Management
- Multiple trading accounts
- Account balance tracking
- Account-specific filtering across all pages
- Account health metrics

### ⚙️ Settings
- Profile management
- MT5 API token management
- Support/feedback system
- Admin support message responses

---

## Database Tables

### Core Tables
- `profiles` - User profile information
- `trading_accounts` - User trading accounts
- `trades` - Individual trade records
- `journal_entries` - Trading journal entries
- `tags` - Trade/journal tags
- `trade_tags` - Junction table for trade tags
- `journal_tags` - Junction table for journal tags

### Support & Admin
- `support_messages` - User feedback/support messages
- `mt5_tokens` - MT5 API integration tokens

### Key Columns
- **trades**: `id`, `user_id`, `symbol`, `side`, `quantity`, `entry_price`, `exit_price`, `entry_date`, `exit_date`, `pnl`, `status`, `setup`, `notes`, `images`, `trading_account_id`
- **journal_entries**: `id`, `user_id`, `title`, `content`, `entry_date`, `entry_type` (setup/market_analysis/lesson/psychology/general), `images`, `files`, `youtube_urls`, `trade_id`
- **trading_accounts**: `id`, `user_id`, `name`, `account_type`, `initial_balance`, `current_balance`

---

## Troubleshooting

### Issue: "Supabase connection failed"
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
- Check that migrations ran successfully in Supabase

### Issue: "File upload not working"
- Ensure `BLOB_READ_WRITE_TOKEN` is set in environment
- Check Vercel Blob is connected to your Vercel project

### Issue: "Auth redirect loop"
- Clear browser cookies and cache
- Verify callback URL in Supabase Auth settings matches `NEXT_PUBLIC_APP_URL`

### Issue: "Database constraint error when creating entry"
- Ensure all migration scripts ran in correct order
- Check that script 014 (psychology entry type) was executed

---

## Next Steps

1. ✅ Create demo trades to explore features
2. ✅ Set up MT5 integration for automated trade import
3. ✅ Customize trading accounts for your needs
4. ✅ Add trading tags for better organization
5. ✅ Configure admin accounts for support responses

---

## Support

For issues:
1. Check troubleshooting section above
2. Review database migration logs in Supabase SQL Editor
3. Open an issue on GitHub repository
4. Contact support through the app's support form

Happy trading! 🚀

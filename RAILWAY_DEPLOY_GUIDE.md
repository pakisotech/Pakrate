# 🚂 Railway Deployment Guide for Beginners
## Deploy Your Pakrate Backend + PostgreSQL Database

---

## 🎯 What We're Doing
Deploying your Node.js backend API and PostgreSQL database to Railway (a cloud platform).

**What is Railway?** It's a service that hosts your backend code and database for free (with limits).

---

## ✅ BEFORE YOU START - Checklist

Make sure you have:
- [ ] Your code is on GitHub (see GITHUB_PUSH_GUIDE.md)
- [ ] A Railway account (we'll create one)
- [ ] Your GitHub login: **support@pakisotech.com** / **Moronima79$$**

---

## 📝 STEP 1: Create a Railway Account

1. Go to https://railway.app
2. Click **"Start a New Project"** or **"Sign Up"**
3. Choose **"Sign up with GitHub"**
4. Log in with your GitHub account: **support@pakisotech.com** / **Moronima79$$**
5. Authorize Railway to access your GitHub repositories

---

## 🚀 STEP 2: Create a New Project

1. On Railway dashboard, click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Click **"Configure GitHub App"**
4. Select **"Only select repositories"**
5. Find and select your **"pakrate"** repository
6. Click **"Install & Authorize"**

---

## 📦 STEP 3: Add PostgreSQL Database

1. In your Railway project, click **"New"**
2. Select **"Database"**
3. Click **"Add PostgreSQL"**
4. Wait for the database to be created (about 30 seconds)
5. Click on the PostgreSQL service to see its details

**You'll see a "Connect" tab with your database URL. We'll need this later!**

---

## ⚙️ STEP 4: Deploy Your Backend

1. Click **"New"** again
2. Select **"GitHub Repo"**
3. Select your **"pakrate"** repository
4. Railway will automatically detect it's a Node.js project

**Important:** You need to tell Railway where your backend code is:

1. Click on your newly added service (it will be named "pakrate")
2. Go to **"Settings"** tab
3. Scroll to **"Root Directory"**
4. Enter: `pakrate-api`
5. Click **"Save"**

---

## 🔐 STEP 5: Set Environment Variables

Your backend needs secret values (API keys, database URL, etc.).

1. Click on your backend service
2. Go to **"Variables"** tab
3. Click **"New Variable"**
4. Add each variable one by one:

### Required Variables:

| Variable Name | Value | Where to Get It |
|--------------|-------|-----------------|
| `DATABASE_URL` | Copy from PostgreSQL service | Click your PostgreSQL service → "Connect" tab |
| `JWT_SECRET` | Create a random string | Just type random letters/numbers (min 32 chars) |
| `PORT` | `3000` | Just type 3000 |
| `FRONTEND_URL` | Your Vercel URL (later) | We'll update this after Vercel deploy |

### Optional Variables (for full functionality):

| Variable Name | Value | Where to Get It |
|--------------|-------|-----------------|
| `OPENAI_API_KEY` | Your OpenAI key | https://platform.openai.com/api-keys |
| `STRIPE_SECRET_KEY` | Your Stripe secret key | https://dashboard.stripe.com/apikeys |
| `STRIPE_PUBLISHABLE_KEY` | Your Stripe publishable key | https://dashboard.stripe.com/apikeys |
| `STRIPE_WEBHOOK_SECRET` | Your Stripe webhook secret | Create in Stripe dashboard |

---

## 🔄 STEP 6: Deploy!

1. Railway will automatically start deploying when you save variables
2. Go to **"Deployments"** tab to see progress
3. Wait for the status to show **"Success"** (green checkmark)

**This takes 2-5 minutes.**

---

## 🌐 STEP 7: Get Your Backend URL

1. Once deployment is successful, go to **"Settings"** tab
2. Click **"Generate Domain"**
3. Railway will create a URL like: `https://pakrate-api.up.railway.app`

**Copy this URL! You'll need it for your frontend.**

---

## ✅ STEP 8: Test Your Backend

Open your browser and go to:
```
https://YOUR_BACKEND_URL/health
```

**Example:** `https://pakrate-api.up.railway.app/health`

If you see a message like `{"status":"ok"}`, your backend is working! 🎉

---

## 🗄️ STEP 9: Set Up Database Tables

Your database is created but empty. You need to create the tables.

### Option A: Using Railway's Command Runner (Easiest)

1. Go to your backend service in Railway
2. Click **"Command Runner"** or **"Shell"**
3. Run: `npx prisma migrate deploy`
4. Wait for it to complete

### Option B: Using Railway CLI (If you have it installed)

```bash
railway login
railway link
railway run npx prisma migrate deploy
```

---

## 🆘 TROUBLESHOOTING

### Problem: "Build failed"
**Solution:** 
1. Check the **"Deploy Logs"** for errors
2. Make sure your `package.json` has a `start` script
3. Common fix: Add `"start": "node dist/index.js"` to package.json scripts

### Problem: "Cannot find module"
**Solution:**
1. Make sure `tsconfig.json` exists in your pakrate-api folder
2. Add this build command in Railway Settings:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

### Problem: "Database connection failed"
**Solution:**
1. Check that `DATABASE_URL` variable is set correctly
2. Make sure you're using the URL from your PostgreSQL service
3. Format should be: `postgresql://username:password@host:port/database`

### Problem: "Port already in use"
**Solution:**
1. Make sure `PORT` variable is set to `3000`
2. Your code should use: `const PORT = process.env.PORT || 3000`

### Problem: "CORS error" when frontend tries to connect
**Solution:**
1. Update `FRONTEND_URL` variable with your actual Vercel URL
2. We'll do this after deploying to Vercel

---

## 📋 QUICK REFERENCE

### Your Railway Project Should Have:
1. ✅ PostgreSQL service (database)
2. ✅ pakrate-api service (backend code)
3. ✅ Environment variables set
4. ✅ Generated domain URL

### Files in Your Backend That Railway Uses:
- `package.json` - Tells Railway how to run your app
- `Dockerfile` (optional) - Custom build instructions
- `railway.toml` (optional) - Railway-specific settings

---

## 🎉 NEXT STEP

Once your backend is deployed:
1. Copy your backend URL
2. Go to Vercel deployment guide
3. Deploy your frontend
4. Update `FRONTEND_URL` in Railway with your Vercel URL

---

## 💰 PRICING NOTE

Railway's free tier includes:
- $5 credit per month
- 512 MB RAM
- 1 GB disk space
- 100 GB egress bandwidth

**For a starter project, this is plenty!** You only pay if you exceed these limits.

---

**Need help?** Tell me which step you're stuck on and what error you see!
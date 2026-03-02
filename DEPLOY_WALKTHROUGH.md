# 🚀 Pakrate Deployment - Complete Step-by-Step Walkthrough

## Pre-Deployment Checklist

Before we start, make sure you have:
- [ ] GitHub account (https://github.com/signup)
- [ ] Railway account (https://railway.app - use GitHub to sign up)
- [ ] Vercel account (https://vercel.com - use GitHub to sign up)
- [ ] Your code ready in `/mnt/okcomputer/output`

---

## 📦 STEP 1: Push Code to GitHub

### 1.1 Create a GitHub Repository

1. Go to https://github.com/new
2. Repository name: `pakrate`
3. Make it **Public** (or Private if you prefer)
4. **DO NOT** initialize with README (we have our own)
5. Click **"Create repository"**

### 1.2 Push Your Code

Open terminal and run:

```bash
# Navigate to your project
cd /mnt/okcomputer/output

# Initialize git
git init

# Add all files
git add .

# Commit with a meaningful message
git commit -m "Initial commit: Pakrate AI App Builder with PostgreSQL, WebSockets, and Admin Dashboard"

# Connect to your GitHub repo
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/pakrate.git

# Push to GitHub
git push -u origin main
```

### 1.3 Verify Push

Go to `https://github.com/YOUR_USERNAME/pakrate` - you should see all your files!

---

## 🚂 STEP 2: Deploy Backend to Railway

### 2.1 Create Railway Account

1. Go to https://railway.app
2. Click **"Login"** → **"Continue with GitHub"**
3. Authorize Railway to access your GitHub

### 2.2 Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. If prompted, click **"Configure GitHub App"** and give Railway access to your repos
4. Select your **"pakrate"** repository
5. Railway will start deploying automatically

### 2.3 Add PostgreSQL Database

1. In your Railway project, click **"New"**
2. Select **"Database"**
3. Click **"Add PostgreSQL"**
4. Railway automatically:
   - Creates the database
   - Sets `DATABASE_URL` environment variable
   - Connects it to your app

### 2.4 Set Environment Variables

1. Click on your **service** (the one with the rocket icon)
2. Go to **"Variables"** tab
3. Click **"New Variable"** and add each:

```
# REQUIRED VARIABLES
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
FRONTEND_URL=https://pakrate.vercel.app

# OPTIONAL - For AI Generation (get from https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-your-openai-api-key-here

# OPTIONAL - For Payments (get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

**Important:** 
- Generate a strong JWT_SECRET: `openssl rand -base64 32`
- The `FRONTEND_URL` will be updated after Vercel deploy

### 2.5 Configure Build Settings

1. Go to **"Settings"** tab
2. Under **"Build"**:
   - Build Command: `npm install && npx prisma generate`
   - Start Command: `npm start`
3. Under **"Healthcheck"**:
   - Healthcheck Path: `/health`
   - Healthcheck Timeout: `100`

### 2.6 Deploy

Railway auto-deploys when you add variables. Click **"Deploy"** if needed.

### 2.7 Get Your API URL

1. Go to **"Settings"** tab
2. Copy the **Domain** (e.g., `pakrate-api.up.railway.app`)
3. Your full API URL is: `https://pakrate-api.up.railway.app`
4. **Save this URL!** You'll need it for Vercel

### 2.8 Test Your API

Open browser and go to:
```
https://your-railway-domain.up.railway.app/health
```

You should see:
```json
{
  "status": "ok",
  "version": "1.0.0"
}
```

---

## 🗄️ STEP 3: Run Database Migrations

### 3.1 Install Railway CLI

```bash
# Install Railway CLI globally
npm install -g @railway/cli

# Login
railway login
```

### 3.2 Link to Your Project

```bash
cd /mnt/okcomputer/output/pakrate-api

# Link to your Railway project
railway link

# Select your project from the list
```

### 3.3 Run Migrations

```bash
# Deploy migrations to production database
railway run npx prisma migrate deploy
```

You should see:
```
Prisma Migrate deployed the following migration(s):
- 20240302000000_init
```

### 3.4 Seed Database (Optional)

```bash
# Add demo data
railway run npm run db:seed
```

This creates:
- Admin user: `admin@pakrate.com` / `admin123`
- Demo user: `demo@pakrate.com` / `demo123`

### 3.5 Verify Database

```bash
# Open Prisma Studio
railway run npx prisma studio
```

This opens a GUI to view your database tables.

---

## ▲ STEP 4: Deploy Frontend to Vercel

### 4.1 Create Vercel Account

1. Go to https://vercel.com/signup
2. Click **"Continue with GitHub"**
3. Authorize Vercel

### 4.2 Import Project

1. Click **"Add New Project"**
2. Select your **"pakrate"** GitHub repository
3. Click **"Import"**

### 4.3 Configure Project

1. **Framework Preset**: Select **"Vite"**
2. **Root Directory**: Type `app` and click **"Continue"**
3. **Build and Output Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`

### 4.4 Add Environment Variable

1. Expand **"Environment Variables"**
2. Add:
   ```
   Name: VITE_API_URL
   Value: https://your-railway-url.up.railway.app/api
   ```
   (Replace with your actual Railway URL from Step 2.7)

3. Click **"Add"**

### 4.5 Deploy

Click **"Deploy"**

Vercel will:
- Build your frontend
- Deploy to global CDN
- Give you a URL like `https://pakrate.vercel.app`

### 4.6 Get Your Frontend URL

1. Wait for deployment to complete
2. Click **"Continue to Dashboard"**
3. Copy the **Domain** (e.g., `pakrate.vercel.app`)
4. **Save this URL!**

---

## 🔗 STEP 5: Finalize Configuration

### 5.1 Update Railway CORS

1. Go back to Railway dashboard
2. Click your service → **"Variables"**
3. Find `FRONTEND_URL`
4. Update it to your actual Vercel URL:
   ```
   FRONTEND_URL=https://pakrate.vercel.app
   ```
5. Railway auto-redeploys

### 5.2 Test Everything

Open your Vercel URL and test:

1. **Homepage loads** ✅
2. **Can register** ✅
3. **Can login** ✅
4. **Can generate app** (if OpenAI key set) ✅
5. **Admin panel works** (`/admin`) ✅

### 5.3 Test API Connection

Open browser console (F12) and check for errors.

---

## 🎉 DEPLOYMENT COMPLETE!

Your URLs:
- **Frontend**: `https://pakrate.vercel.app`
- **Backend API**: `https://pakrate-api.up.railway.app`
- **Health Check**: `https://pakrate-api.up.railway.app/health`
- **Admin Panel**: `https://pakrate.vercel.app/admin`

---

## 🔄 Auto-Deploy Setup

From now on, deployments are automatic!

```bash
# Make changes locally
git add .
git commit -m "Add new feature"
git push origin main

# Railway & Vercel auto-deploy! 🎉
```

---

## 🛠️ Troubleshooting

### "Cannot connect to database"
```bash
# Check Railway status
railway status

# Re-run migrations
railway run npx prisma migrate deploy
```

### "CORS error" in browser
- Update `FRONTEND_URL` in Railway to match Vercel URL exactly
- Must include `https://`

### "Build failed"
```bash
# Check logs in Railway dashboard
railway logs

# Or in Vercel dashboard
```

### "404 on API routes"
- Verify `VITE_API_URL` ends with `/api`
- Test: `https://your-api.up.railway.app/health`

---

## 📞 Next Steps

1. **Add API Keys** for OpenAI and Stripe
2. **Set up custom domain** (see CUSTOM_DOMAIN.md)
3. **Add monitoring** (see MONITORING.md)
4. **Configure CI/CD** (see CICD.md)

---

**Need help? Check the other guides or ask! 🚀**

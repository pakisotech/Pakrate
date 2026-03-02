# Deploy Pakrate to Railway (Step-by-Step)

## 🚂 Why Railway?

- ✅ **Easiest deployment** - One-click from GitHub
- ✅ **Free PostgreSQL** included
- ✅ **Automatic HTTPS**
- ✅ **Generous free tier** ($5/month credit)
- ✅ **Native Node.js support**
- ✅ **Auto-deploy on git push**

---

## 📋 Prerequisites

1. **GitHub account** - https://github.com
2. **Railway account** - https://railway.app (sign up with GitHub)
3. **Vercel account** - https://vercel.com (for frontend)

---

## 🚀 Step 1: Push Code to GitHub

```bash
# Navigate to project
cd /mnt/okcomputer/output

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Pakrate AI App Builder"

# Create GitHub repo (do this on GitHub.com first, then:)
git remote add origin https://github.com/YOUR_USERNAME/pakrate.git

# Push
git push -u origin main
```

---

## 🚀 Step 2: Deploy Backend to Railway

### Method A: Web Dashboard (Recommended for beginners)

1. **Go to Railway:** https://railway.app

2. **Click "New Project"**

3. **Select "Deploy from GitHub repo"**

4. **Choose your `pakrate` repository**

5. **Add PostgreSQL Database:**
   - Click "New" → "Database" → "Add PostgreSQL"
   - Railway creates it automatically
   - Note the connection string (will be auto-added as env var)

6. **Add Redis (optional, for caching):**
   - Click "New" → "Database" → "Add Redis"

7. **Configure Environment Variables:**
   
   Go to your service → "Variables" tab, add:
   
   ```
   NODE_ENV=production
   JWT_SECRET=your-super-secret-random-string-min-32-chars
   FRONTEND_URL=https://your-frontend-url.vercel.app
   
   # Optional - for AI generation
   OPENAI_API_KEY=sk-your-openai-key
   
   # Optional - for payments
   STRIPE_SECRET_KEY=sk_test_your-stripe-key
   STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
   STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
   ```

8. **Deploy!**
   - Railway auto-deploys on every git push
   - Click "Deploy" to manually deploy

9. **Get your API URL:**
   - Go to your service → "Settings"
   - Copy the domain (e.g., `pakrate-api.up.railway.app`)

---

### Method B: Railway CLI (For advanced users)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
cd pakrate-api
railway link

# Add PostgreSQL
railway add --database postgres

# Set environment variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your-secret-key

# Deploy
railway up
```

---

## 🚀 Step 3: Run Database Migrations

```bash
# Connect to Railway
railway login
railway link

# Run migrations
railway run npx prisma migrate deploy

# Seed database (optional)
railway run npm run db:seed
```

---

## 🚀 Step 4: Deploy Frontend to Vercel

1. **Go to Vercel:** https://vercel.com

2. **Click "Add New Project"**

3. **Import from GitHub**
   - Select your `pakrate` repo
   - Select the `app` folder as root directory

4. **Configure Build Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`

5. **Add Environment Variables:**
   ```
   VITE_API_URL=https://your-railway-api-url/api
   ```
   (Replace with your actual Railway URL)

6. **Deploy!**

---

## 🚀 Step 5: Update CORS & Finalize

1. **Go back to Railway**

2. **Update `FRONTEND_URL` environment variable:**
   ```
   FRONTEND_URL=https://your-vercel-frontend-url.vercel.app
   ```

3. **Redeploy backend** (Railway auto-redeploys on env var change)

---

## ✅ Verification Checklist

- [ ] Backend deployed on Railway
- [ ] PostgreSQL database connected
- [ ] Database migrations run
- [ ] Frontend deployed on Vercel
- [ ] Environment variables set
- [ ] CORS configured
- [ ] API URL working (test `/health` endpoint)

---

## 🔗 Your URLs After Deployment

| Service | URL Example |
|---------|-------------|
| Backend API | `https://pakrate-api.up.railway.app` |
| Frontend | `https://pakrate.vercel.app` |
| API Health | `https://pakrate-api.up.railway.app/health` |
| Admin Panel | `https://pakrate.vercel.app/admin` |

---

## 💰 Pricing

### Railway Free Tier:
- **$5/month credit** (enough for small apps)
- PostgreSQL: Included
- 512MB RAM, shared CPU
- 100GB bandwidth

### Vercel Free Tier:
- **Unlimited** hobby projects
- 100GB bandwidth
- Serverless functions

### Total Cost: **$0/month** for starter apps!

---

## 🔄 Auto-Deploy Setup

Both Railway and Vercel auto-deploy on git push:

```bash
# Make changes
git add .
git commit -m "Update feature"
git push

# Both platforms auto-deploy! 🎉
```

---

## 🛠️ Troubleshooting

### Backend won't start?
```bash
# Check logs in Railway dashboard
# Or:
railway logs
```

### Database connection error?
- Verify `DATABASE_URL` is set
- Check PostgreSQL is provisioned
- Run migrations: `railway run npx prisma migrate deploy`

### CORS errors?
- Update `FRONTEND_URL` in Railway to match your Vercel URL
- Include `https://` prefix

### Frontend can't connect to API?
- Verify `VITE_API_URL` is set correctly
- Must end with `/api`

---

## 📞 Need Help?

- **Railway Docs:** https://docs.railway.app
- **Vercel Docs:** https://vercel.com/docs
- **Prisma Docs:** https://www.prisma.io/docs

---

**Ready to deploy? Follow the steps above! 🚀**

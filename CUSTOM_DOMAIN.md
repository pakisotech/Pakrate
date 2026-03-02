# 🌐 Custom Domain Setup Guide

## Overview

Connect your own domain (e.g., `pakrate.com`) instead of using the default Railway/Vercel URLs.

**Example:**
- Frontend: `https://pakrate.com`
- API: `https://api.pakrate.com`

---

## 📋 Prerequisites

- [ ] Own a domain (buy from Namecheap, GoDaddy, Cloudflare, etc.)
- [ ] Backend deployed on Railway
- [ ] Frontend deployed on Vercel

---

## 🛒 Step 1: Buy a Domain

### Recommended Domain Registrars:

| Registrar | Price | Features |
|-----------|-------|----------|
| **Namecheap** ⭐ | ~$10/year | Free WHOIS privacy |
| Cloudflare | Wholesale price | Free DNS, fast |
| Google Domains | ~$12/year | Simple, reliable |
| GoDaddy | ~$12/year | Popular, sometimes pushy upsells |

### Recommended:
- **Namecheap** for buying
- **Cloudflare** for DNS (free, fast, secure)

---

## ☁️ Step 2: Set Up Cloudflare DNS (Recommended)

### 2.1 Create Cloudflare Account

1. Go to https://dash.cloudflare.com/sign-up
2. Sign up with email
3. Click **"Add a Site"**
4. Enter your domain (e.g., `pakrate.com`)
5. Select **"Free"** plan
6. Click **"Continue"**

### 2.2 Update Nameservers

Cloudflare will give you 2 nameservers like:
```
clay.ns.cloudflare.com
dana.ns.cloudflare.com
```

Go to your domain registrar and update nameservers:

**For Namecheap:**
1. Login to https://namecheap.com
2. Go to **"Domain List"**
3. Click **"Manage"** next to your domain
4. Under **"Nameservers"**, select **"Custom DNS"**
5. Enter Cloudflare nameservers
6. Save

**Wait 5-30 minutes** for DNS to propagate.

---

## 🚂 Step 3: Configure Backend Domain (Railway)

### 3.1 Add Custom Domain in Railway

1. Go to https://railway.app
2. Click your project
3. Click your **backend service**
4. Go to **"Settings"** tab
5. Under **"Domain"**, click **"Custom Domain"**
6. Enter: `api.yourdomain.com` (e.g., `api.pakrate.com`)
7. Click **"Add"**

### 3.2 Add DNS Record in Cloudflare

Railway will show you a **CNAME** record to add:
```
Type: CNAME
Name: api
Target: your-railway-domain.up.railway.app
```

In Cloudflare:
1. Go to your domain
2. Click **"DNS"** tab
3. Click **"Add Record"**
4. Add the CNAME record
5. **Turn OFF proxy** (gray cloud) - Railway needs direct connection
6. Save

### 3.3 Verify

Wait a few minutes, then test:
```bash
curl https://api.yourdomain.com/health
```

Should return:
```json
{"status":"ok"}
```

---

## ▲ Step 4: Configure Frontend Domain (Vercel)

### 4.1 Add Custom Domain in Vercel

1. Go to https://vercel.com/dashboard
2. Click your **frontend project**
3. Go to **"Settings"** tab
4. Click **"Domains"**
5. Enter: `yourdomain.com` (e.g., `pakrate.com`)
6. Click **"Add"**

### 4.2 Configure DNS in Cloudflare

Vercel will show you what DNS records to add. Usually:

**Option A: Apex Domain (recommended)**
```
Type: A
Name: @
Target: 76.76.21.21
Proxy: ON (orange cloud)
```

**Option B: WWW subdomain**
```
Type: CNAME
Name: www
Target: cname.vercel-dns.com
Proxy: ON (orange cloud)
```

### 4.3 Add Both Records (Best Practice)

In Cloudflare DNS, add both:

```
# Apex domain
Type: A
Name: @
IPv4 address: 76.76.21.21
Proxy status: Proxied (orange cloud)

# WWW redirect
Type: CNAME
Name: www
Target: cname.vercel-dns.com
Proxy status: Proxied (orange cloud)
```

### 4.4 Redirect WWW to Apex (Optional)

In Vercel:
1. Go to **"Domains"**
2. Click your domain
3. Enable **"Redirect www to apex"**

### 4.5 Verify

Open browser:
```
https://yourdomain.com
```

Your site should load! 🎉

---

## 🔗 Step 5: Update Environment Variables

### 5.1 Update Railway CORS

1. Go to Railway dashboard
2. Click your backend service
3. Go to **"Variables"**
4. Update `FRONTEND_URL`:
   ```
   FRONTEND_URL=https://yourdomain.com
   ```
5. Railway auto-redeploys

### 5.2 Update Vercel API URL (if needed)

If you changed the API domain:
1. Go to Vercel dashboard
2. Click your project
3. Go to **"Settings"** → **"Environment Variables"**
4. Update `VITE_API_URL`:
   ```
   https://api.yourdomain.com/api
   ```
5. Redeploy: **"Deployments"** → **"Redeploy"**

---

## 🔒 Step 6: Enable SSL/HTTPS (Auto)

Both Railway and Vercel automatically provide SSL certificates!

**Cloudflare adds extra security:**
1. Go to Cloudflare → your domain
2. Click **"SSL/TLS"**
3. Set to **"Full (strict)"**
4. Enable **"Always Use HTTPS"**

---

## 📊 Complete DNS Configuration Example

For domain `pakrate.com`:

```
# Apex domain → Vercel
Type: A
Name: @
Target: 76.76.21.21
Proxy: ON

# WWW → Vercel
Type: CNAME
Name: www
Target: cname.vercel-dns.com
Proxy: ON

# API → Railway
Type: CNAME
Name: api
Target: pakrate-api.up.railway.app
Proxy: OFF

# Admin (optional)
Type: CNAME
Name: admin
Target: cname.vercel-dns.com
Proxy: ON
```

---

## 🎯 Final URLs

| Service | URL |
|---------|-----|
| Frontend | `https://pakrate.com` |
| API | `https://api.pakrate.com` |
| Admin | `https://pakrate.com/admin` |

---

## 🛠️ Troubleshooting

### "Domain not working"
- Check DNS propagation: https://dnschecker.org
- Wait up to 24 hours for full propagation
- Verify nameservers are updated

### "SSL certificate error"
- In Cloudflare, set SSL/TLS to "Full (strict)"
- Wait for certificate to issue (can take 24 hours)

### "CORS errors"
- Update `FRONTEND_URL` in Railway to match exactly
- Include `https://` and no trailing slash

### "API not connecting"
- Verify `VITE_API_URL` in Vercel
- Test API directly: `https://api.yourdomain.com/health`

---

## 💰 Cost Breakdown

| Service | Cost |
|---------|------|
| Domain (Namecheap) | ~$10/year |
| Cloudflare DNS | Free |
| Railway hosting | Free tier |
| Vercel hosting | Free tier |
| **Total** | **~$10/year** |

---

## ✅ Custom Domain Checklist

- [ ] Bought domain
- [ ] Set up Cloudflare
- [ ] Updated nameservers
- [ ] Added Railway custom domain
- [ ] Added Vercel custom domain
- [ ] Configured DNS records
- [ ] Updated environment variables
- [ ] Tested HTTPS
- [ ] Verified SSL

---

**Your custom domain is ready! 🌐**

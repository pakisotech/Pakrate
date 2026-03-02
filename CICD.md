# 🔄 CI/CD Pipeline Setup

## Overview

Automate testing, building, and deployment with GitHub Actions.

**What CI/CD does:**
- ✅ Run tests on every pull request
- ✅ Check code quality
- ✅ Deploy automatically on merge to main
- ✅ Create releases
- ✅ Send deployment notifications

---

## 📋 Workflow Files Created

```
.github/workflows/
├── ci-cd.yml       # Main deployment pipeline
└── pr-checks.yml   # Pull request checks
```

---

## 🔐 Required Secrets

### GitHub Secrets Setup

1. Go to your GitHub repository
2. Click **"Settings"** → **"Secrets and variables"** → **"Actions"**
3. Click **"New repository secret"**

### Required Secrets:

| Secret Name | Description | How to Get |
|-------------|-------------|------------|
| `RAILWAY_TOKEN` | Railway deployment token | Railway Dashboard → Tokens |
| `VERCEL_TOKEN` | Vercel deployment token | Vercel Settings → Tokens |
| `VERCEL_ORG_ID` | Vercel organization ID | Vercel Project Settings |
| `VERCEL_PROJECT_ID` | Vercel project ID | Vercel Project Settings |
| `VITE_API_URL` | Production API URL | Your Railway domain |

### Optional Secrets:

| Secret Name | Description |
|-------------|-------------|
| `VITE_SENTRY_DSN` | Sentry error tracking |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics ID |
| `SLACK_WEBHOOK` | Slack notifications |

---

## 🔑 How to Get Secrets

### Railway Token

1. Go to https://railway.app
2. Click your profile (top right)
3. Click **"Tokens"**
4. Click **"New Token"**
5. Name: `GitHub Actions`
6. Copy the token
7. Add to GitHub as `RAILWAY_TOKEN`

### Vercel Token

1. Go to https://vercel.com/account/tokens
2. Click **"Create Token"**
3. Name: `GitHub Actions`
4. Copy the token
5. Add to GitHub as `VERCEL_TOKEN`

### Vercel Org & Project IDs

1. Go to your Vercel project
2. Click **"Settings"**
3. Scroll to **"General"**
4. Copy:
   - `ORG_ID` → `VERCEL_ORG_ID`
   - `PROJECT_ID` → `VERCEL_PROJECT_ID`

---

## 🔄 CI/CD Pipeline Explained

### Pipeline Flow

```
Push to main
    │
    ▼
┌─────────────────┐
│ 1. Run Tests    │
│    - Frontend   │
│    - Backend    │
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│ 2. Security Scan│
│    - npm audit  │
│    - CodeQL     │
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│ 3. Deploy       │
│    - Backend    │
│    - Frontend   │
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│ 4. Notify       │
│    - Slack      │
│    - Release    │
└─────────────────┘
```

### PR Checks Flow

```
Pull Request
    │
    ▼
┌─────────────────┐
│ 1. Lint         │
│    - ESLint     │
│    - TypeScript │
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│ 2. Build        │
│    - Frontend   │
│    - Backend    │
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│ 3. Preview      │
│    - Vercel URL │
└─────────────────┘
```

---

## 🚀 How It Works

### On Pull Request:

1. **Lint & Type Check** - Ensures code quality
2. **Build Test** - Makes sure it compiles
3. **Deploy Preview** - Creates preview URL
4. **Comment Results** - Posts status on PR

### On Merge to Main:

1. **Run Tests** - Full test suite
2. **Security Scan** - Check for vulnerabilities
3. **Deploy Backend** - Push to Railway
4. **Run Migrations** - Update database
5. **Deploy Frontend** - Push to Vercel
6. **Create Release** - GitHub release with changelog
7. **Send Notifications** - Slack/email

---

## 📊 Pipeline Status

View pipeline status:

1. Go to your GitHub repository
2. Click **"Actions"** tab
3. See all workflow runs
4. Click any run for details

---

## 🛠️ Customizing the Pipeline

### Add More Tests

Edit `.github/workflows/pr-checks.yml`:

```yaml
- name: Run unit tests
  working-directory: ./app
  run: npm test
```

### Add E2E Tests (Playwright)

```yaml
- name: Install Playwright
  run: npx playwright install

- name: Run E2E tests
  run: npx playwright test
```

### Add Notification Channels

```yaml
- name: Notify Discord
  uses: Ilshidur/action-discord@master
  env:
    DISCORD_WEBHOOK: ${{ secrets.DISCORD_WEBHOOK }}
  with:
    args: 'Deployment complete! 🚀'
```

---

## 🔄 Branch Strategy

### Recommended Git Flow:

```
main (production)
  │
  ├── develop (staging)
  │     │
  │     ├── feature/login
  │     ├── feature/payments
  │     └── bugfix/auth
  │
  └── hotfix/security
```

### How to Use:

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
git add .
git commit -m "Add new feature"

# Push and create PR
git push origin feature/my-feature
# Create PR on GitHub → develop

# After review, merge to develop
# CI auto-deploys to staging

# When ready for production
git checkout main
git merge develop
git push origin main
# CI auto-deploys to production
```

---

## 📈 Monitoring Deployments

### GitHub Actions Dashboard

1. Go to **"Actions"** tab
2. See all workflow runs
3. Green = Success, Red = Failed
4. Click for detailed logs

### View Deployment History

```bash
# See recent commits
git log --oneline -10

# See deployment tags
git tag -l
```

---

## 🚨 Troubleshooting

### "RAILWAY_TOKEN not found"

**Solution:**
1. Go to Railway → Profile → Tokens
2. Create new token
3. Add to GitHub Secrets as `RAILWAY_TOKEN`

### "VERCEL_TOKEN not found"

**Solution:**
1. Go to Vercel → Account Settings → Tokens
2. Create new token
3. Add to GitHub Secrets as `VERCEL_TOKEN`

### "Build failed"

**Solution:**
1. Check Actions logs
2. Fix the error locally
3. Push fix
4. Pipeline re-runs automatically

### "Deployment stuck"

**Solution:**
1. Cancel the workflow
2. Check Railway/Vercel status
3. Re-run the workflow

---

## 🎯 Best Practices

### 1. Write Good Commit Messages

```
feat: Add user authentication
fix: Fix login redirect bug
docs: Update API documentation
test: Add unit tests for auth
refactor: Simplify login logic
```

### 2. Use PR Templates

Create `.github/pull_request_template.md`:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change

## Testing
- [ ] Unit tests pass
- [ ] Manual testing done

## Checklist
- [ ] Code follows style guide
- [ ] Self-review completed
- [ ] Documentation updated
```

### 3. Require Reviews

1. Go to GitHub → Settings → Branches
2. Add rule for `main`:
   - Require pull request reviews
   - Require status checks to pass
   - Include administrators

---

## 📊 CI/CD Metrics

Track these metrics:

| Metric | Target |
|--------|--------|
| Build time | < 5 minutes |
| Test coverage | > 80% |
| Deployment frequency | Daily |
| Failed deployments | < 5% |
| Rollback time | < 10 minutes |

---

## ✅ CI/CD Checklist

- [ ] GitHub repository created
- [ ] Secrets configured
- [ ] Railway token added
- [ ] Vercel token added
- [ ] API URL configured
- [ ] Workflow files committed
- [ ] Tested on PR
- [ ] Tested on merge
- [ ] Notifications working
- [ ] Team trained on process

---

**Your CI/CD pipeline is ready! 🚀**

Every push to `main` will now auto-deploy!
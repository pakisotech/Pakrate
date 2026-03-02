#!/bin/bash
# Pakrate Deployment Script
# Run this on your local machine to deploy everything

set -e

echo "🚀 Pakrate Deployment Script"
echo "============================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
GITHUB_USERNAME="pakisotech"
GITHUB_REPO="pakrate"
GITHUB_EMAIL="support@pakisotech.com"

echo -e "${BLUE}Step 1: Checking prerequisites...${NC}"

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo -e "${RED}Git is not installed. Please install git first.${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Prerequisites met${NC}"
echo ""

# Navigate to project directory
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo -e "${BLUE}Step 2: Setting up Git...${NC}"

# Configure git
git config --global user.email "$GITHUB_EMAIL"
git config --global user.name "Pakisotech"

# Initialize git if not already
if [ ! -d ".git" ]; then
    git init
    git branch -m main
fi

echo -e "${GREEN}✓ Git configured${NC}"
echo ""

echo -e "${BLUE}Step 3: Creating GitHub repository...${NC}"
echo ""
echo -e "${YELLOW}Please follow these steps manually:${NC}"
echo ""
echo "1. Go to: https://github.com/new"
echo "2. Repository name: pakrate"
echo "3. Make it Public"
echo "4. Click 'Create repository'"
echo ""
read -p "Press Enter when you've created the GitHub repository..."

echo ""
echo -e "${BLUE}Step 4: Pushing code to GitHub...${NC}"

# Add all files
git add .

# Commit
git commit -m "Initial commit: Pakrate AI App Builder" || echo "Already committed"

# Add remote
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$GITHUB_USERNAME/$GITHUB_REPO.git"

# Push
echo -e "${YELLOW}You may be prompted for your GitHub password...${NC}"
git push -u origin main --force

echo -e "${GREEN}✓ Code pushed to GitHub${NC}"
echo ""

echo -e "${BLUE}Step 5: Installing Railway CLI...${NC}"

# Install Railway CLI
if ! command -v railway &> /dev/null; then
    npm install -g @railway/cli
fi

echo -e "${GREEN}✓ Railway CLI installed${NC}"
echo ""

echo -e "${BLUE}Step 6: Deploying to Railway...${NC}"
echo ""
echo -e "${YELLOW}Please follow these steps:${NC}"
echo ""
echo "1. Go to: https://railway.app"
echo "2. Click 'Login' and sign in with GitHub"
echo "3. Click 'New Project'"
echo "4. Select 'Deploy from GitHub repo'"
echo "5. Select 'pakrate' repository"
echo "6. Click 'New' → 'Database' → 'Add PostgreSQL'"
echo "7. Go to your service → 'Variables' tab"
echo "8. Add these environment variables:"
echo ""
echo "   NODE_ENV=production"
echo "   JWT_SECRET=$(openssl rand -base64 32)"
echo "   FRONTEND_URL=https://pakrate.vercel.app"
echo ""
echo "9. Click 'Deploy'"
echo ""
read -p "Press Enter when Railway deployment is complete..."

echo ""
echo -e "${BLUE}Step 7: Running database migrations...${NC}"

cd pakrate-api
railway login
railway link
railway run npx prisma migrate deploy

echo -e "${GREEN}✓ Database migrations complete${NC}"
echo ""

# Get Railway URL
RAILWAY_URL=$(railway domain 2>/dev/null || echo "your-railway-url.up.railway.app")
echo -e "${GREEN}Backend URL: https://$RAILWAY_URL${NC}"
echo ""

echo -e "${BLUE}Step 8: Deploying to Vercel...${NC}"
echo ""
echo -e "${YELLOW}Please follow these steps:${NC}"
echo ""
echo "1. Go to: https://vercel.com"
echo "2. Click 'Add New Project'"
echo "3. Import from GitHub - select 'pakrate'"
echo "4. Framework Preset: Select 'Vite'"
echo "5. Root Directory: Type 'app'"
echo "6. Add Environment Variable:"
echo ""
echo "   Name: VITE_API_URL"
echo "   Value: https://$RAILWAY_URL/api"
echo ""
echo "7. Click 'Deploy'"
echo ""
read -p "Press Enter when Vercel deployment is complete..."

echo ""
echo -e "${BLUE}Step 9: Finalizing...${NC}"
echo ""
echo -e "${YELLOW}Please update FRONTEND_URL in Railway:${NC}"
echo ""
echo "1. Go to Railway dashboard"
echo "2. Click your service → 'Variables'"
echo "3. Update FRONTWAY_URL to your actual Vercel URL"
echo ""

echo ""
echo -e "${GREEN}🎉 DEPLOYMENT COMPLETE!${NC}"
echo ""
echo "============================="
echo "Your Pakrate app is now live!"
echo "============================="
echo ""
echo "Next steps:"
echo "1. Test your app at the Vercel URL"
echo "2. Add API keys for OpenAI and Stripe (optional)"
echo "3. Set up custom domain (see CUSTOM_DOMAIN.md)"
echo "4. Add monitoring (see MONITORING.md)"
echo ""
echo "Admin login: admin@pakrate.com / admin123"
echo ""

# 📊 Monitoring & Analytics Setup

## Overview

Add error tracking, performance monitoring, and user analytics to Pakrate.

**Tools we'll set up:**
- **Sentry** - Error tracking & performance
- **Google Analytics** - User analytics
- **Uptime monitoring** - Service health

---

## 🐛 Part 1: Sentry Error Tracking

### 1.1 Create Sentry Account

1. Go to https://sentry.io/signup/
2. Sign up with GitHub or email
3. Create a new organization (e.g., "pakrate")
4. Create a new project:
   - Platform: **"React"** for frontend
   - Name: `pakrate-frontend`

### 1.2 Get DSN

After creating project, Sentry shows you a DSN:
```
https://abc123@o123456.ingest.sentry.io/1234567
```

**Save this!** You'll need it for both frontend and backend.

### 1.3 Install Sentry in Frontend

```bash
cd /mnt/okcomputer/output/app

# Install Sentry SDK
npm install @sentry/react @sentry/tracing
```

### 1.4 Configure Sentry in Frontend

Create `src/lib/sentry.ts`:

```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

export function initSentry() {
  if (import.meta.env.PROD) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      integrations: [
        new BrowserTracing({
          tracePropagationTargets: [import.meta.env.VITE_API_URL],
        }),
      ],
      tracesSampleRate: 1.0,
      environment: import.meta.env.MODE,
      
      // Before sending, check if user is logged in
      beforeSend(event) {
        // Don't send errors in development
        if (import.meta.env.DEV) {
          return null;
        }
        return event;
      },
    });
  }
}

// Error boundary component
export const SentryErrorBoundary = Sentry.ErrorBoundary;
```

### 1.5 Initialize Sentry in App

Update `src/main.tsx`:

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './lib/auth-context';
import { initSentry } from './lib/sentry';

// Initialize Sentry
initSentry();

const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));

// ... rest of your code
```

### 1.6 Add Sentry to Vercel Environment

1. Go to Vercel dashboard
2. Click your project
3. Go to **"Settings"** → **"Environment Variables"**
4. Add:
   ```
   Name: VITE_SENTRY_DSN
   Value: https://your-sentry-dsn@sentry.io/project-id
   ```

### 1.7 Install Sentry in Backend

```bash
cd /mnt/okcomputer/output/pakrate-api

npm install @sentry/node @sentry/tracing
```

### 1.8 Configure Sentry in Backend

Create `src/lib/sentry.js`:

```javascript
const Sentry = require('@sentry/node');
const Tracing = require('@sentry/tracing');

function initSentry(app) {
  if (process.env.NODE_ENV === 'production') {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      integrations: [
        new Sentry.Integrations.Http({ tracing: true }),
        new Tracing.Integrations.Express({ app }),
      ],
      tracesSampleRate: 1.0,
      environment: process.env.NODE_ENV,
    });

    // RequestHandler creates a separate execution context
    app.use(Sentry.Handlers.requestHandler());
    
    // TracingHandler creates a trace for every incoming request
    app.use(Sentry.Handlers.tracingHandler());
  }
}

function errorHandler() {
  return Sentry.Handlers.errorHandler({
    shouldHandleError(error) {
      // Capture all 500 errors
      if (error.status === 500) {
        return true;
      }
      return false;
    },
  });
}

module.exports = { initSentry, errorHandler };
```

### 1.9 Update Backend Server

Update `src/index.js`:

```javascript
const express = require('express');
const { initSentry, errorHandler: sentryErrorHandler } = require('./lib/sentry');

const app = express();

// Initialize Sentry BEFORE other middleware
initSentry(app);

// ... your existing middleware

// The error handler must be before any other error middleware
app.use(sentryErrorHandler());

// Your existing error handler
app.use(errorHandler);
```

### 1.10 Add Sentry DSN to Railway

1. Go to Railway dashboard
2. Click your backend service
3. Go to **"Variables"**
4. Add:
   ```
   SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
   ```

### 1.11 Test Error Tracking

Add a test error button in your app:

```tsx
<button onClick={() => {
  throw new Error('Test Sentry error');
}}>
  Test Error
</button>
```

Click it, then check Sentry dashboard - you should see the error!

---

## 📈 Part 2: Google Analytics

### 2.1 Create Google Analytics Account

1. Go to https://analytics.google.com
2. Sign in with Google account
3. Click **"Start measuring"**
4. Account name: `Pakrate`
5. Property name: `Pakrate Web`
6. Time zone: Your timezone
7. Currency: USD
8. Click **"Next"**

### 2.2 Get Measurement ID

After setup, you'll get a Measurement ID:
```
G-XXXXXXXXXX
```

### 2.3 Install Google Analytics

```bash
cd /mnt/okcomputer/output/app

npm install react-ga4
```

### 2.4 Create Analytics Module

Create `src/lib/analytics.ts`:

```typescript
import ReactGA from 'react-ga4';

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

export function initAnalytics() {
  if (GA_MEASUREMENT_ID && import.meta.env.PROD) {
    ReactGA.initialize(GA_MEASUREMENT_ID);
  }
}

export function trackPageView(path: string) {
  if (GA_MEASUREMENT_ID && import.meta.env.PROD) {
    ReactGA.send({ hitType: 'pageview', page: path });
  }
}

export function trackEvent(
  category: string,
  action: string,
  label?: string,
  value?: number
) {
  if (GA_MEASUREMENT_ID && import.meta.env.PROD) {
    ReactGA.event({
      category,
      action,
      label,
      value,
    });
  }
}

// Track specific events
export const analytics = {
  // User actions
  userRegistered: () => trackEvent('User', 'Registered'),
  userLoggedIn: () => trackEvent('User', 'Logged In'),
  
  // App actions
  appGenerated: (appName: string) => trackEvent('App', 'Generated', appName),
  appDeployed: (appName: string) => trackEvent('App', 'Deployed', appName),
  
  // AI actions
  aiPromptSubmitted: () => trackEvent('AI', 'Prompt Submitted'),
  aiGenerationCompleted: () => trackEvent('AI', 'Generation Completed'),
  
  // Payment actions
  subscriptionStarted: (plan: string) => trackEvent('Payment', 'Subscription Started', plan),
  subscriptionCompleted: (plan: string) => trackEvent('Payment', 'Subscription Completed', plan),
};
```

### 2.5 Initialize Analytics

Update `src/main.tsx`:

```typescript
import { initAnalytics } from './lib/analytics';

// Initialize analytics
initAnalytics();
initSentry();
```

### 2.6 Track Page Views

Update `src/App.tsx` to track route changes:

```typescript
import { useEffect } from 'react';
import { trackPageView } from './lib/analytics';

function App() {
  // Track page views
  useEffect(() => {
    trackPageView(window.location.pathname);
  }, []);
  
  // ... rest of your code
}
```

### 2.7 Track Events

Example: Track app generation:

```typescript
import { analytics } from './lib/analytics';

const handleGenerate = async () => {
  analytics.aiPromptSubmitted();
  
  try {
    const response = await aiApi.generate(prompt);
    analytics.aiGenerationCompleted();
    analytics.appGenerated(response.app.name);
  } catch (error) {
    // Error tracked by Sentry
  }
};
```

### 2.8 Add GA ID to Vercel

1. Go to Vercel dashboard
2. Click your project
3. Go to **"Settings"** → **"Environment Variables"**
4. Add:
   ```
   Name: VITE_GA_MEASUREMENT_ID
   Value: G-XXXXXXXXXX
   ```

---

## ⏱️ Part 3: Uptime Monitoring

### 3.1 UptimeRobot (Free)

1. Go to https://uptimerobot.com
2. Sign up for free account
3. Click **"Add New Monitor"**
4. Configure:
   - Monitor Type: **HTTP(s)**
   - Friendly Name: `Pakrate API`
   - URL: `https://api.yourdomain.com/health`
   - Monitoring Interval: **5 minutes**
5. Click **"Create Monitor"**

### 3.2 Add Alert Contacts

1. Go to **"My Settings"** → **"Alert Contacts"**
2. Add:
   - Email
   - SMS (optional)
   - Slack webhook (optional)
   - Discord webhook (optional)

### 3.3 Status Page (Optional)

Create a public status page:
1. Go to **"Status Pages"**
2. Click **"Add Status Page"**
3. Configure your monitors
4. Get public URL like `status.pakrate.com`

---

## 📊 Part 4: Railway/Vercel Built-in Monitoring

### Railway Metrics

1. Go to Railway dashboard
2. Click your service
3. Go to **"Metrics"** tab
4. See:
   - CPU usage
   - Memory usage
   - Network traffic
   - Request latency

### Vercel Analytics

1. Go to Vercel dashboard
2. Click your project
3. Go to **"Analytics"** tab
4. See:
   - Page views
   - Unique visitors
   - Core Web Vitals
   - Performance metrics

---

## 🔐 Environment Variables Summary

### Frontend (Vercel)

```
VITE_API_URL=https://api.yourdomain.com/api
VITE_SENTRY_DSN=https://...sentry.io/...
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

### Backend (Railway)

```
SENTRY_DSN=https://...sentry.io/...
```

---

## 📈 What You'll Monitor

| Tool | Monitors |
|------|----------|
| **Sentry** | Errors, crashes, performance |
| **Google Analytics** | Users, page views, events |
| **UptimeRobot** | API availability |
| **Railway Metrics** | CPU, memory, traffic |
| **Vercel Analytics** | Web performance |

---

## 🎯 Key Metrics to Watch

### Errors (Sentry)
- Error rate < 1%
- P95 response time < 500ms
- No unhandled exceptions

### Users (Google Analytics)
- Daily active users
- Conversion rate (free → paid)
- Most popular features

### Performance
- API uptime > 99.9%
- Page load time < 3s
- Core Web Vitals (LCP, FID, CLS)

---

## ✅ Monitoring Checklist

- [ ] Sentry account created
- [ ] Frontend Sentry configured
- [ ] Backend Sentry configured
- [ ] Google Analytics set up
- [ ] Analytics events tracked
- [ ] UptimeRobot configured
- [ ] Alert contacts added
- [ ] All environment variables set

---

**Your app is now fully monitored! 📊**

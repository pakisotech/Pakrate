# Pakrate - AI App Builder

A full-stack AI-powered application generator that turns natural language descriptions into working web applications.

## 🚀 Features

### Core Features
- **AI App Generation** - Describe your app in plain English, get a fully functional web app
- **Full-Stack Generation** - Frontend, backend, database, and authentication all generated automatically
- **Chat-Based Refinement** - Iterate on your app through natural conversation
- **Instant Deployment** - Deploy apps with one click
- **Code Export** - Download clean, production-ready code (Pro/Team plans)

### Authentication & Users
- Email/password authentication with secure password hashing
- Google OAuth integration
- JWT-based session management
- User profiles and usage tracking

### Pricing & Payments
- **Starter (Free)** - 1 app, 100 AI messages/month
- **Pro ($29/month)** - Unlimited apps, 1000 AI messages, custom domains
- **Team ($79/month)** - Collaboration, SSO, audit logs, dedicated support
- Stripe integration for payments

### Tech Stack

#### Frontend
- React + TypeScript
- Tailwind CSS
- GSAP for animations
- shadcn/ui components
- Vite build tool

#### Backend
- Node.js + Express
- JSON file-based database (easily upgradeable)
- JWT authentication
- OpenAI GPT-4 integration
- Stripe payment processing

## 📁 Project Structure

```
pakrate/
├── app/                    # Frontend React application
│   ├── src/
│   │   ├── lib/           # API client and auth context
│   │   ├── App.tsx        # Main application
│   │   └── ...
│   └── dist/              # Built frontend files
│
├── pakrate-api/           # Backend API server
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth and error handling
│   │   ├── models/        # Database models
│   │   └── index.js       # Server entry point
│   ├── data/              # Database files (created at runtime)
│   └── deploys/           # Deployed apps (created at runtime)
│
└── PROJECT_README.md      # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### 1. Start the Backend

```bash
cd pakrate-api
npm install
npm start
```

The backend will start on `http://localhost:3001`

### 2. Start the Frontend

```bash
cd app
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### 3. Open in Browser

Navigate to `http://localhost:5173` to see the application.

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in `pakrate-api/`:

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your-super-secret-jwt-key

# Optional - for AI generation
OPENAI_API_KEY=sk-your-openai-key

# Optional - for payments
STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

### Frontend Environment Variables

Create a `.env` file in `app/`:

```env
VITE_API_URL=http://localhost:3001/api
```

## 🔑 API Keys Setup

### OpenAI API Key (for AI generation)
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add it to your `.env` file as `OPENAI_API_KEY`

Without this key, the app works in demo mode with mock responses.

### Stripe API Keys (for payments)
1. Go to https://dashboard.stripe.com/apikeys
2. Get your test keys
3. Add them to your `.env` file

Without these keys, payments work in demo mode.

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user

### AI Generation Endpoints
- `POST /api/ai/generate` - Generate app from prompt
- `POST /api/ai/refine` - Refine app with chat
- `GET /api/ai/history` - Get generation history

### App Management Endpoints
- `GET /api/apps` - List user's apps
- `POST /api/apps` - Create new app
- `GET /api/apps/:id` - Get app details
- `PATCH /api/apps/:id` - Update app
- `DELETE /api/apps/:id` - Delete app
- `POST /api/apps/:id/deploy` - Deploy app
- `GET /api/apps/:id/export` - Export app code

### Payment Endpoints
- `GET /api/payments/config` - Get Stripe config
- `POST /api/payments/create-checkout-session` - Create checkout
- `GET /api/payments/subscription` - Get subscription status

## 🎯 Demo Mode

The application works without any API keys in demo mode:
- AI generation returns mock app structures
- Payments show mock checkout flows
- All features are functional for testing

## 🚢 Deployment

### Deploy Frontend
Build the frontend:
```bash
cd app
npm run build
```

Deploy the `dist/` folder to any static hosting service (Vercel, Netlify, etc.)

### Deploy Backend
Deploy the `pakrate-api/` folder to any Node.js hosting service:
- Railway
- Render
- Heroku
- DigitalOcean App Platform

### Environment Variables for Production

Update these for production:
- `NODE_ENV=production`
- `FRONTEND_URL=https://your-frontend-url.com`
- `JWT_SECRET` - Use a strong random string
- `OPENAI_API_KEY` - Your production OpenAI key
- `STRIPE_SECRET_KEY` - Your production Stripe key

## 🔒 Security

- Passwords are hashed with PBKDF2 (100,000 iterations)
- JWT tokens expire after 7 days
- CORS configured for frontend origin
- Input validation on all endpoints

## 🛣️ Roadmap

- [ ] PostgreSQL database support
- [ ] Real-time collaboration
- [ ] More AI models (Claude, Gemini)
- [ ] Template marketplace
- [ ] Custom component library
- [ ] API integrations marketplace

## 📄 License

MIT License - feel free to use this for your own projects!

## 🤝 Support

For questions or issues:
- Email: support@pakrate.com
- Documentation: https://docs.pakrate.com

---

Built with ❤️ by the Pakrate team

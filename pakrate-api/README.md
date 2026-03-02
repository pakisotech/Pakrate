# Pakrate Backend API

This is the backend API for Pakrate - AI App Builder.

## Features

- **Authentication**: JWT-based auth with email/password and Google OAuth
- **Database**: JSON file-based storage (easily upgradeable to PostgreSQL)
- **AI Integration**: OpenAI GPT-4 for app generation
- **Payments**: Stripe integration for subscriptions
- **App Management**: CRUD operations for generated apps

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Start the server**:
   ```bash
   npm run dev
   ```

The server will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user

### Apps
- `GET /api/apps` - List user's apps
- `POST /api/apps` - Create new app
- `GET /api/apps/:id` - Get app details
- `PATCH /api/apps/:id` - Update app
- `DELETE /api/apps/:id` - Delete app
- `POST /api/apps/:id/deploy` - Deploy app
- `GET /api/apps/:id/export` - Export app code

### AI Generation
- `POST /api/ai/generate` - Generate app from prompt
- `POST /api/ai/refine` - Refine app with chat
- `GET /api/ai/history` - Get generation history

### User
- `GET /api/users/profile` - Get user profile
- `PATCH /api/users/profile` - Update profile
- `GET /api/users/usage` - Get usage stats
- `POST /api/users/change-password` - Change password
- `DELETE /api/users/account` - Delete account

### Payments
- `GET /api/payments/config` - Get Stripe publishable key
- `POST /api/payments/create-checkout-session` - Create checkout
- `POST /api/payments/create-portal-session` - Create billing portal
- `GET /api/payments/subscription` - Get subscription status
- `POST /api/payments/webhook` - Stripe webhook

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3001) |
| `JWT_SECRET` | Secret for JWT signing | Yes |
| `OPENAI_API_KEY` | OpenAI API key | No (demo mode works without) |
| `STRIPE_SECRET_KEY` | Stripe secret key | No (demo mode works without) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | No |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | No |
| `FRONTEND_URL` | Frontend URL for CORS | No |

## Demo Mode

The backend works in demo mode without API keys:
- AI generation returns mock app structures
- Payments return mock checkout sessions
- All features are functional for testing

## Upgrading to Production

### Database
Replace the JSON file storage with PostgreSQL:

1. Install Prisma:
   ```bash
   npm install @prisma/client prisma
   npx prisma init
   ```

2. Update `schema.prisma` with your models

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

### Email
Add email service for notifications:
- SendGrid
- AWS SES
- Mailgun

### File Storage
Add cloud storage for deployments:
- AWS S3
- Google Cloud Storage
- Cloudflare R2

## License

MIT

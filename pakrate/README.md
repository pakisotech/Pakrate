# Pakrate - AI-Powered Full-Stack App Generator

Turn your ideas into working web apps with AI.

## Features

- 🤖 AI-Powered Generation
- 🚀 Full-Stack (Frontend + Backend + Database)
- 🔐 JWT Authentication
- 🗄️ PostgreSQL Database
- 💳 Stripe Payments

## Project Structure

```
pakrate/
├── app/              # React Frontend
└── pakrate-api/      # Node.js Backend
```

## Deployment

### Railway (Backend + Database)

1. Push code to GitHub
2. Create project on Railway
3. Add PostgreSQL database
4. Deploy from GitHub repo
5. Set environment variables

### Vercel (Frontend)

1. Import GitHub repo
2. Set root directory to `app`
3. Deploy

## Environment Variables

### Backend
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `PORT` - Server port (default: 3000)
- `OPENAI_API_KEY` - OpenAI API key
- `STRIPE_SECRET_KEY` - Stripe secret key

### Frontend
- `VITE_API_URL` - Backend API URL
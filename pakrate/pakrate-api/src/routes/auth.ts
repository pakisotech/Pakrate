import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { hashPassword, verifyPassword, signToken } from '../lib/auth'

const router = Router()

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

router.post('/signup', async (req, res) => {
  try {
    const { email, password, name } = signupSchema.parse(req.body)

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' })
    }

    const hashedPassword = await hashPassword(password)

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        aiMessagesUsed: true,
        aiMessagesLimit: true,
        appsLimit: true,
        isAdmin: true,
      }
    })

    const token = signToken({ userId: user.id, email: user.email })

    res.json({ user, token })
  } catch (error: any) {
    console.error('Signup error:', error)
    res.status(400).json({ error: error.message || 'Signup failed' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body)

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const isValid = await verifyPassword(password, user.password)

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = signToken({ userId: user.id, email: user.email })

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        aiMessagesUsed: user.aiMessagesUsed,
        aiMessagesLimit: user.aiMessagesLimit,
        appsLimit: user.appsLimit,
        isAdmin: user.isAdmin,
      },
      token
    })
  } catch (error: any) {
    console.error('Login error:', error)
    res.status(400).json({ error: error.message || 'Login failed' })
  }
})

export default router
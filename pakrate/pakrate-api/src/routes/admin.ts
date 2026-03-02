import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { verifyToken } from '../lib/auth'

const router = Router()

// Middleware to verify admin
const requireAdmin = async (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const token = authHeader.substring(7)
  const payload = verifyToken(token)

  if (!payload) {
    return res.status(401).json({ error: 'Invalid token' })
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId }
  })

  if (!user?.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' })
  }

  req.user = payload
  next()
}

// Get dashboard stats
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalApps,
      totalGenerations,
      activeSubscriptions,
      recentUsers,
      recentApps,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.app.count(),
      prisma.generation.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, name: true, createdAt: true }
      }),
      prisma.app.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, status: true, createdAt: true, user: { select: { email: true } } }
      }),
    ])

    res.json({
      stats: {
        totalUsers,
        totalApps,
        totalGenerations,
        activeSubscriptions,
      },
      recentUsers,
      recentApps,
    })
  } catch (error: any) {
    console.error('Admin stats error:', error)
    res.status(500).json({ error: error.message })
  }
})

// Get all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        isAdmin: true,
        aiMessagesUsed: true,
        aiMessagesLimit: true,
        createdAt: true,
        _count: {
          select: { apps: true }
        }
      }
    })

    res.json({ users })
  } catch (error: any) {
    console.error('Get users error:', error)
    res.status(500).json({ error: error.message })
  }
})

// Get all apps
router.get('/apps', requireAdmin, async (req, res) => {
  try {
    const apps = await prisma.app.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { email: true, name: true }
        }
      }
    })

    res.json({ apps })
  } catch (error: any) {
    console.error('Get apps error:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
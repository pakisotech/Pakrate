import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { verifyToken } from '../lib/auth'

const router = Router()

const authenticate = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const token = authHeader.substring(7)
  const payload = verifyToken(token)

  if (!payload) {
    return res.status(401).json({ error: 'Invalid token' })
  }

  req.user = payload
  next()
}

router.get('/', authenticate, async (req, res) => {
  try {
    const apps = await prisma.app.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        deployedUrl: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    res.json({ apps })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/:id', authenticate, async (req, res) => {
  try {
    const app = await prisma.app.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.userId
      }
    })

    if (!app) {
      return res.status(404).json({ error: 'App not found' })
    }

    res.json({ app })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const app = await prisma.app.deleteMany({
      where: {
        id: req.params.id,
        userId: req.user.userId
      }
    })

    if (app.count === 0) {
      return res.status(404).json({ error: 'App not found' })
    }

    res.json({ success: true })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

export default router
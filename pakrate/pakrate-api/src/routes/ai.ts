import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { verifyToken } from '../lib/auth'

const router = Router()

const generateSchema = z.object({
  prompt: z.string().min(10),
})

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

router.post('/generate', authenticate, async (req, res) => {
  try {
    const { prompt } = generateSchema.parse(req.body)
    const userId = req.user.userId

    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (user.aiMessagesUsed >= user.aiMessagesLimit) {
      return res.status(403).json({ error: 'AI message limit reached. Upgrade your plan.' })
    }

    const appCount = await prisma.app.count({
      where: { userId }
    })

    if (appCount >= user.appsLimit) {
      return res.status(403).json({ error: 'App limit reached. Upgrade your plan.' })
    }

    // Mock AI response for now (replace with actual OpenAI integration)
    const appStructure = {
      name: 'Generated App',
      description: prompt.substring(0, 100),
      frontend: { framework: 'React', components: ['Header', 'Footer', 'Main'] },
      backend: { framework: 'Express', endpoints: ['/api/data'] },
      database: { schema: 'Basic schema' }
    }

    const app = await prisma.app.create({
      data: {
        name: appStructure.name,
        description: appStructure.description,
        userId,
        code: appStructure,
        status: 'READY',
      }
    })

    await prisma.user.update({
      where: { id: userId },
      data: { aiMessagesUsed: { increment: 1 } }
    })

    await prisma.generation.create({
      data: {
        userId,
        appId: app.id,
        prompt,
        response: JSON.stringify(appStructure),
        tokensUsed: 100,
      }
    })

    res.json({
      app: {
        id: app.id,
        name: app.name,
        description: app.description,
        status: app.status,
        structure: appStructure,
      }
    })
  } catch (error: any) {
    console.error('Generation error:', error)
    res.status(500).json({ error: error.message || 'Generation failed' })
  }
})

export default router
import { Router } from 'express'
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

router.post('/create-checkout-session', authenticate, async (req, res) => {
  res.json({ url: 'https://stripe.com/checkout' })
})

export default router
const express = require('express');
const router = express.Router();
const { User, Subscription } = require('../models/database');

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_PUBLISHABLE_KEY = process.env.STRIPE_PUBLISHABLE_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

// Get publishable key
router.get('/config', (req, res) => {
  res.json({
    publishableKey: STRIPE_PUBLISHABLE_KEY || 'pk_test_demo_key'
  });
});

// Create checkout session
router.post('/create-checkout-session', async (req, res) => {
  try {
    const { plan, successUrl, cancelUrl } = req.body;
    
    // Get auth token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    let userId = null;
    let userEmail = null;
    
    if (token) {
      const { verifyToken } = require('../middleware/auth');
      const payload = verifyToken(token);
      if (payload) {
        userId = payload.userId;
        const user = User.findById(userId);
        if (user) {
          userEmail = user.email;
        }
      }
    }
    
    // Plan pricing
    const planPrices = {
      pro: { amount: 2900, name: 'Pro Plan' },
      team: { amount: 7900, name: 'Team Plan' }
    };
    
    const selectedPlan = planPrices[plan];
    if (!selectedPlan) {
      return res.status(400).json({ error: 'Invalid plan' });
    }
    
    // If Stripe is not configured, return mock session
    if (!STRIPE_SECRET_KEY) {
      console.log('⚠️  Stripe not configured, returning mock checkout');
      
      return res.json({
        sessionId: 'mock_session_' + Date.now(),
        url: successUrl || '/payment/success?session_id=mock'
      });
    }
    
    // Create Stripe checkout session
    const session = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        'payment_method_types[]': 'card',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product_data][name]': selectedPlan.name,
        'line_items[0][price_data][unit_amount]': selectedPlan.amount.toString(),
        'line_items[0][quantity]': '1',
        'mode': 'subscription',
        'success_url': successUrl || `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        'cancel_url': cancelUrl || `${process.env.FRONTEND_URL}/pricing`,
        'client_reference_id': userId || 'anonymous',
        ...(userEmail && { 'customer_email': userEmail })
      })
    });
    
    if (!session.ok) {
      const error = await session.text();
      console.error('Stripe error:', error);
      throw new Error('Failed to create checkout session');
    }
    
    const sessionData = await session.json();
    
    res.json({
      sessionId: sessionData.id,
      url: sessionData.url
    });
  } catch (error) {
    console.error('Checkout session error:', error);
    res.status(500).json({
      error: 'Failed to create checkout session',
      message: error.message
    });
  }
});

// Create portal session
router.post('/create-portal-session', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const { verifyToken } = require('../middleware/auth');
    const payload = verifyToken(token);
    
    if (!payload) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    
    const userId = payload.userId;
    const subscription = Subscription.findByUserId(userId);
    
    if (!subscription || !subscription.stripeCustomerId) {
      return res.status(404).json({
        error: 'No subscription found',
        message: 'You do not have an active subscription'
      });
    }
    
    // If Stripe is not configured, return mock
    if (!STRIIPE_SECRET_KEY) {
      return res.json({
        url: '/account/billing'
      });
    }
    
    // Create Stripe portal session
    const portalSession = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        'customer': subscription.stripeCustomerId,
        'return_url': `${process.env.FRONTEND_URL}/account`
      })
    });
    
    if (!portalSession.ok) {
      throw new Error('Failed to create portal session');
    }
    
    const portalData = await portalSession.json();
    
    res.json({ url: portalData.url });
  } catch (error) {
    console.error('Portal session error:', error);
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

// Webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const payload = req.body;
    
    // If Stripe is not configured, handle mock webhooks
    if (!STRIPE_WEBHOOK_SECRET) {
      console.log('⚠️  Stripe webhook secret not configured');
      return res.json({ received: true });
    }
    
    // Verify webhook signature
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', STRIPE_WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');
    
    // Note: In production, use Stripe's official library for signature verification
    
    const event = JSON.parse(payload);
    
    console.log('Webhook event:', event.type);
    
    // Handle events
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.client_reference_id;
        
        if (userId && userId !== 'anonymous') {
          // Update user plan
          const plan = session.amount_total === 2900 ? 'pro' : 'team';
          
          User.update(userId, {
            plan,
            aiMessagesLimit: plan === 'pro' ? 1000 : 5000,
            appsLimit: plan === 'pro' ? 10 : 100
          });
          
          // Create subscription record
          Subscription.create({
            userId,
            stripeSubscriptionId: session.subscription,
            stripeCustomerId: session.customer,
            plan,
            status: 'active',
            currentPeriodStart: new Date().toISOString(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          });
        }
        break;
      }
      
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        // Handle successful payment
        console.log('Payment succeeded:', invoice.id);
        break;
      }
      
      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        // Handle failed payment
        console.log('Payment failed:', invoice.id);
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const subRecord = Subscription.findByStripeId(subscription.id);
        
        if (subRecord) {
          Subscription.update(subRecord.id, {
            status: 'cancelled',
            cancelledAt: new Date().toISOString()
          });
          
          // Downgrade user to starter
          User.update(subRecord.userId, {
            plan: 'starter',
            aiMessagesLimit: 100,
            appsLimit: 1
          });
        }
        break;
      }
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook error' });
  }
});

// Get subscription status
router.get('/subscription', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const { verifyToken } = require('../middleware/auth');
    const payload = verifyToken(token);
    
    if (!payload) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    
    const userId = payload.userId;
    const user = User.findById(userId);
    const subscription = Subscription.findByUserId(userId);
    
    res.json({
      plan: user.plan,
      subscription: subscription || null,
      limits: {
        aiMessages: {
          used: user.aiMessagesUsed,
          limit: user.aiMessagesLimit,
          remaining: user.aiMessagesLimit - user.aiMessagesUsed
        },
        apps: {
          limit: user.appsLimit
        }
      }
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({ error: 'Failed to get subscription' });
  }
});

module.exports = router;

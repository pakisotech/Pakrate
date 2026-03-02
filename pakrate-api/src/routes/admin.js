const express = require('express');
const router = express.Router();
const { prisma } = require('../lib/prisma');

// Get admin dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalApps,
      totalGenerations,
      activeSubscriptions,
      recentUsers,
      recentApps,
      usersByPlan,
      appsByStatus
    ] = await Promise.all([
      prisma.user.count(),
      prisma.app.count(),
      prisma.generation.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          plan: true,
          createdAt: true,
          lastLoginAt: true
        }
      }),
      prisma.app.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } }
        }
      }),
      prisma.user.groupBy({
        by: ['plan'],
        _count: { plan: true }
      }),
      prisma.app.groupBy({
        by: ['status'],
        _count: { status: true }
      })
    ]);

    // Calculate revenue (mock calculation)
    const planPrices = { STARTER: 0, PRO: 29, TEAM: 79, ENTERPRISE: 199 };
    const subscriptions = await prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      include: { user: { select: { plan: true } } }
    });
    
    const monthlyRevenue = subscriptions.reduce((sum, sub) => {
      return sum + (planPrices[sub.user.plan] || 0);
    }, 0);

    res.json({
      stats: {
        totalUsers,
        totalApps,
        totalGenerations,
        activeSubscriptions,
        monthlyRevenue,
        activeUsersNow: Math.floor(Math.random() * 100) + 50 // Mock real-time data
      },
      recentUsers,
      recentApps,
      usersByPlan,
      appsByStatus
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to get admin stats' });
  }
});

// Get all users with pagination
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', plan = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      AND: [
        search ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' } },
            { name: { contains: search, mode: 'insensitive' } }
          ]
        } : {},
        plan ? { plan } : {}
      ]
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          plan: true,
          isActive: true,
          isAdmin: true,
          createdAt: true,
          lastLoginAt: true,
          aiMessagesUsed: true,
          _count: { apps: true }
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users: users.map(u => ({
        ...u,
        appsCount: u._count.apps
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update user
router.patch('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { plan, isActive, isAdmin, aiMessagesLimit, appsLimit } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(plan && { plan }),
        ...(isActive !== undefined && { isActive }),
        ...(isAdmin !== undefined && { isAdmin }),
        ...(aiMessagesLimit && { aiMessagesLimit }),
        ...(appsLimit && { appsLimit })
      },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        isActive: true,
        isAdmin: true
      }
    });

    res.json({ message: 'User updated', user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting yourself
    if (id === req.user.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await prisma.user.delete({ where: { id } });

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get all apps
router.get('/apps', async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = status ? { status } : {};

    const [apps, total] = await Promise.all([
      prisma.app.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } }
        }
      }),
      prisma.app.count({ where })
    ]);

    res.json({
      apps,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Admin apps error:', error);
    res.status(500).json({ error: 'Failed to get apps' });
  }
});

// Get system activity
router.get('/activity', async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const activities = await prisma.activity.findMany({
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        app: { select: { name: true } }
      }
    });

    res.json({ activities });
  } catch (error) {
    console.error('Admin activity error:', error);
    res.status(500).json({ error: 'Failed to get activity' });
  }
});

// Get system settings
router.get('/settings', async (req, res) => {
  try {
    // Return current system configuration
    res.json({
      settings: {
        maintenanceMode: false,
        allowRegistration: true,
        allowAIGeneration: true,
        maxAppsPerUser: {
          STARTER: 1,
          PRO: 10,
          TEAM: 100,
          ENTERPRISE: 1000
        },
        maxAIMessagesPerMonth: {
          STARTER: 100,
          PRO: 1000,
          TEAM: 5000,
          ENTERPRISE: 50000
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

// Update system settings
router.patch('/settings', async (req, res) => {
  try {
    const { maintenanceMode, allowRegistration, allowAIGeneration } = req.body;

    // In a real implementation, save to database or config file
    res.json({
      message: 'Settings updated',
      settings: { maintenanceMode, allowRegistration, allowAIGeneration }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

module.exports = router;

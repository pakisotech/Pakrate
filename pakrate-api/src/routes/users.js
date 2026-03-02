const express = require('express');
const router = express.Router();
const { User } = require('../models/database');

// Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update user profile
router.patch('/profile', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, company, website } = req.body;
    
    const updates = {};
    if (name) updates.name = name;
    if (company) updates.company = company;
    if (website) updates.website = website;
    
    const user = User.update(userId, updates);
    
    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user usage stats
router.get('/usage', async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = User.findById(userId);
    const { App, Generation } = require('../models/database');
    
    const apps = App.findByUserId(userId);
    const generations = Generation.findByUserId(userId);
    
    res.json({
      usage: {
        ai: {
          used: user.aiMessagesUsed,
          limit: user.aiMessagesLimit,
          remaining: user.aiMessagesLimit - user.aiMessagesUsed
        },
        apps: {
          created: apps.length,
          limit: user.appsLimit,
          remaining: user.appsLimit - apps.length
        },
        generations: generations.length
      },
      plan: user.plan
    });
  } catch (error) {
    console.error('Get usage error:', error);
    res.status(500).json({ error: 'Failed to get usage stats' });
  }
});

// Change password
router.post('/change-password', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Missing fields',
        message: 'Current password and new password are required'
      });
    }
    
    if (newPassword.length < 8) {
      return res.status(400).json({
        error: 'Weak password',
        message: 'New password must be at least 8 characters long'
      });
    }
    
    // Get user with password
    const { readDB, writeDB, hashPassword, verifyPassword } = require('../models/database');
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = db.users[userIndex];
    
    // Verify current password
    const isValid = verifyPassword(currentPassword, user.password);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Current password is incorrect'
      });
    }
    
    // Update password
    db.users[userIndex].password = hashPassword(newPassword);
    db.users[userIndex].updatedAt = new Date().toISOString();
    writeDB(db);
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Delete account
router.delete('/account', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({
        error: 'Password required',
        message: 'Please provide your password to delete your account'
      });
    }
    
    // Get user with password
    const { readDB, writeDB, verifyPassword } = require('../models/database');
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = db.users[userIndex];
    
    // Verify password
    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Password is incorrect'
      });
    }
    
    // Delete user's apps
    const { App } = require('../models/database');
    const userApps = App.findByUserId(userId);
    userApps.forEach(app => App.delete(app.id));
    
    // Delete user
    db.users.splice(userIndex, 1);
    writeDB(db);
    
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;

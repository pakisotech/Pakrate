const express = require('express');
const router = express.Router();
const { App, User } = require('../models/database');
const fs = require('fs');
const path = require('path');

// Get all apps for current user
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const apps = App.findByUserId(userId);
    
    res.json({ apps });
  } catch (error) {
    console.error('Get apps error:', error);
    res.status(500).json({ error: 'Failed to get apps' });
  }
});

// Get single app
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const app = App.findById(id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }
    
    if (app.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json({ app });
  } catch (error) {
    console.error('Get app error:', error);
    res.status(500).json({ error: 'Failed to get app' });
  }
});

// Create new app (manual creation)
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, description } = req.body;
    
    // Check app limits
    const user = User.findById(userId);
    const userApps = App.findByUserId(userId);
    
    if (userApps.length >= user.appsLimit) {
      return res.status(429).json({
        error: 'App limit exceeded',
        message: `Your plan allows up to ${user.appsLimit} app${user.appsLimit > 1 ? 's' : ''}. Please upgrade to create more.`,
        upgradeUrl: '/pricing'
      });
    }
    
    const app = App.create({
      userId,
      name: name || 'Untitled App',
      description: description || '',
      status: 'draft'
    });
    
    res.status(201).json({
      message: 'App created successfully',
      app
    });
  } catch (error) {
    console.error('Create app error:', error);
    res.status(500).json({ error: 'Failed to create app' });
  }
});

// Update app
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const updates = req.body;
    
    const app = App.findById(id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }
    
    if (app.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const updatedApp = App.update(id, updates);
    
    res.json({
      message: 'App updated successfully',
      app: updatedApp
    });
  } catch (error) {
    console.error('Update app error:', error);
    res.status(500).json({ error: 'Failed to update app' });
  }
});

// Delete app
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const app = App.findById(id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }
    
    if (app.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Delete deployed files if exists
    if (app.deployedPath) {
      const deployPath = path.join(__dirname, '../../deploys', app.deployedPath);
      if (fs.existsSync(deployPath)) {
        fs.rmSync(deployPath, { recursive: true });
      }
    }
    
    App.delete(id);
    
    res.json({ message: 'App deleted successfully' });
  } catch (error) {
    console.error('Delete app error:', error);
    res.status(500).json({ error: 'Failed to delete app' });
  }
});

// Deploy app
router.post('/:id/deploy', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const app = App.findById(id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }
    
    if (app.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (!app.generatedCode) {
      return res.status(400).json({
        error: 'No code to deploy',
        message: 'Please generate code for this app first'
      });
    }
    
    // Create deployment
    const deployId = `deploy-${Date.now()}`;
    const deployPath = path.join(__dirname, '../../deploys', deployId);
    
    // Ensure deploys directory exists
    if (!fs.existsSync(path.dirname(deployPath))) {
      fs.mkdirSync(path.dirname(deployPath), { recursive: true });
    }
    
    fs.mkdirSync(deployPath, { recursive: true });
    
    // Write generated code to files
    const code = app.generatedCode.code || {};
    Object.entries(code).forEach(([filePath, content]) => {
      const fullPath = path.join(deployPath, filePath);
      const dir = path.dirname(fullPath);
      
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(fullPath, content);
    });
    
    // Create index.html if not exists
    const indexPath = path.join(deployPath, 'index.html');
    if (!fs.existsSync(indexPath)) {
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${app.name}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <div id="root"></div>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script type="text/babel" src="App.jsx"></script>
</body>
</html>`;
      fs.writeFileSync(indexPath, html);
    }
    
    // Update app
    const updatedApp = App.update(id, {
      status: 'deployed',
      deployedUrl: `/deploys/${deployId}/index.html`,
      deployedPath: deployId,
      deployedAt: new Date().toISOString()
    });
    
    res.json({
      message: 'App deployed successfully',
      app: updatedApp,
      deployUrl: `/deploys/${deployId}/index.html`
    });
  } catch (error) {
    console.error('Deploy error:', error);
    res.status(500).json({ error: 'Failed to deploy app' });
  }
});

// Export app code
router.get('/:id/export', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    
    const app = App.findById(id);
    
    if (!app) {
      return res.status(404).json({ error: 'App not found' });
    }
    
    if (app.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (!app.generatedCode) {
      return res.status(400).json({
        error: 'No code to export',
        message: 'Please generate code for this app first'
      });
    }
    
    // Check if user has export permission (Pro plan or higher)
    const user = User.findById(userId);
    if (user.plan === 'starter') {
      return res.status(403).json({
        error: 'Upgrade required',
        message: 'Code export is available on Pro and Team plans',
        upgradeUrl: '/pricing'
      });
    }
    
    res.json({
      message: 'Code exported successfully',
      code: app.generatedCode.code,
      dependencies: app.generatedCode.dependencies,
      appStructure: app.generatedCode.appStructure
    });
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Failed to export code' });
  }
});

module.exports = router;

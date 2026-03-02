const express = require('express');
const router = express.Router();
const { User, App, Generation } = require('../models/database');

// OpenAI API configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Generate app from prompt
router.post('/generate', async (req, res) => {
  try {
    const { prompt, appName } = req.body;
    const userId = req.user.userId;

    // Validation
    if (!prompt) {
      return res.status(400).json({
        error: 'Missing prompt',
        message: 'Please provide a description of the app you want to build'
      });
    }

    // Check AI usage limits
    if (!User.canUseAi(userId)) {
      return res.status(429).json({
        error: 'AI limit exceeded',
        message: 'You have reached your monthly AI message limit. Please upgrade your plan.',
        upgradeUrl: '/pricing'
      });
    }

    // Check if OpenAI API key is configured
    if (!OPENAI_API_KEY) {
      // Return mock response for demo without API key
      console.log('⚠️  OpenAI API key not configured, returning mock response');
      
      // Increment usage
      User.incrementAiUsage(userId);
      
      // Log generation
      Generation.create({
        userId,
        prompt,
        status: 'completed',
        model: 'mock'
      });

      // Return mock generated app
      return res.json({
        message: 'App generated successfully (Demo mode)',
        app: generateMockApp(prompt, appName),
        usage: {
          used: 1,
          limit: 100
        }
      });
    }

    // Call OpenAI API
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an expert full-stack developer and UI/UX designer. Your task is to generate complete React applications based on user descriptions.

Respond with a JSON object containing:
1. "appStructure": Object with pages, components, and data models
2. "code": Object with file paths as keys and code content as values
3. "dependencies": Array of npm packages needed
4. "description": Brief description of what was built

Generate production-ready code with:
- Modern React with hooks
- Tailwind CSS for styling
- Proper component structure
- Form handling and validation
- Database schema suggestions
- Authentication if needed`
          },
          {
            role: 'user',
            content: `Build an app for: ${prompt}`
          }
        ],
        temperature: 0.7,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate app');
    }

    const data = await response.json();
    const generatedContent = data.choices[0].message.content;
    
    // Parse the generated content
    let generatedApp;
    try {
      generatedApp = JSON.parse(generatedContent);
    } catch (e) {
      // If not valid JSON, wrap it
      generatedApp = {
        description: generatedContent,
        appStructure: {},
        code: {},
        dependencies: []
      };
    }

    // Increment usage
    User.incrementAiUsage(userId);

    // Create app record
    const app = App.create({
      userId,
      name: appName || generatedApp.appStructure?.name || 'Untitled App',
      description: prompt,
      generatedCode: generatedApp,
      status: 'generated'
    });

    // Log generation
    Generation.create({
      userId,
      prompt,
      appId: app.id,
      status: 'completed',
      model: 'gpt-4o',
      tokensUsed: data.usage?.total_tokens
    });

    // Get updated usage
    const user = User.findById(userId);

    res.json({
      message: 'App generated successfully',
      app: {
        ...app,
        generatedCode: generatedApp
      },
      usage: {
        used: user.aiMessagesUsed,
        limit: user.aiMessagesLimit
      }
    });

  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({
      error: 'Generation failed',
      message: 'An error occurred while generating your app. Please try again.'
    });
  }
});

// Refine app with chat
router.post('/refine', async (req, res) => {
  try {
    const { appId, message, currentCode } = req.body;
    const userId = req.user.userId;

    // Validation
    if (!appId || !message) {
      return res.status(400).json({
        error: 'Missing fields',
        message: 'App ID and message are required'
      });
    }

    // Check AI usage limits
    if (!User.canUseAi(userId)) {
      return res.status(429).json({
        error: 'AI limit exceeded',
        message: 'You have reached your monthly AI message limit. Please upgrade your plan.'
      });
    }

    // Verify app ownership
    const app = App.findById(appId);
    if (!app || app.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have permission to modify this app'
      });
    }

    // Check OpenAI API key
    if (!OPENAI_API_KEY) {
      // Return mock refinement
      User.incrementAiUsage(userId);
      
      return res.json({
        message: 'Changes applied (Demo mode)',
        response: `I've updated the app based on your request: "${message}"`,
        changes: ['Updated component styling', 'Added new feature'],
        usage: { used: 1, limit: 100 }
      });
    }

    // Call OpenAI for refinement
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are an AI assistant helping refine a web application. Provide specific code changes and explanations.'
          },
          {
            role: 'user',
            content: `Current app code: ${JSON.stringify(currentCode || app.generatedCode)}

User request: ${message}

Please provide the updated code and explain what changes were made.`
          }
        ],
        temperature: 0.7,
        max_tokens: 4000
      })
    });

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Increment usage
    User.incrementAiUsage(userId);

    // Update app
    App.update(appId, {
      generatedCode: {
        ...app.generatedCode,
        lastRefinement: aiResponse
      },
      updatedAt: new Date().toISOString()
    });

    res.json({
      message: 'Changes applied',
      response: aiResponse,
      usage: {
        used: User.findById(userId).aiMessagesUsed,
        limit: User.findById(userId).aiMessagesLimit
      }
    });

  } catch (error) {
    console.error('Refinement error:', error);
    res.status(500).json({
      error: 'Refinement failed',
      message: 'An error occurred while refining your app'
    });
  }
});

// Get generation history
router.get('/history', async (req, res) => {
  try {
    const userId = req.user.userId;
    const history = Generation.findByUserId(userId);
    
    res.json({ history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

// Mock app generator for demo
function generateMockApp(prompt, appName) {
  const name = appName || prompt.split(' ').slice(0, 3).join(' ');
  
  return {
    id: 'mock-' + Date.now(),
    name: name.charAt(0).toUpperCase() + name.slice(1),
    description: prompt,
    appStructure: {
      name: name.charAt(0).toUpperCase() + name.slice(1),
      pages: ['Home', 'Dashboard', 'Settings'],
      components: ['Header', 'Sidebar', 'DataTable', 'Form'],
      database: {
        collections: ['users', 'items', 'settings']
      }
    },
    code: {
      'App.jsx': `import React from 'react';\nimport { Header, Sidebar, DataTable } from './components';\n\nexport default function App() {\n  return (\n    <div className="app">\n      <Header />\n      <Sidebar />\n      <main>\n        <DataTable />\n      </main>\n    </div>\n  );\n}`,
      'components/Header.jsx': `export function Header() {\n  return <header className="bg-blue-600 text-white p-4">${name}</header>;\n}`,
      'components/DataTable.jsx': `export function DataTable() {\n  return <table className="w-full"><thead><tr><th>Name</th><th>Status</th></tr></thead></table>;\n}`
    },
    dependencies: ['react', 'react-dom', 'tailwindcss'],
    status: 'generated'
  };
}

module.exports = router;

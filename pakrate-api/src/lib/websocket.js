const { Server } = require('socket.io');
const { verifyToken } = require('../middleware/auth');
const { prisma } = require('./prisma');

let io = null;

// Connected users by app
const appRooms = new Map();

function initializeWebSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const payload = verifyToken(token);
      if (!payload) {
        return next(new Error('Invalid token'));
      }

      // Get user from database
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, name: true, email: true, avatar: true }
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.user.name} (${socket.id})`);

    // Join app room for collaboration
    socket.on('join-app', async (appId) => {
      try {
        // Check if user has access to this app
        const app = await prisma.app.findFirst({
          where: {
            id: appId,
            OR: [
              { userId: socket.user.id },
              { collaborators: { some: { userId: socket.user.id } } }
            ]
          },
          include: {
            user: { select: { id: true, name: true, email: true } },
            collaborators: {
              include: {
                user: { select: { id: true, name: true, email: true, avatar: true } }
              }
            }
          }
        });

        if (!app) {
          socket.emit('error', { message: 'App not found or access denied' });
          return;
        }

        // Leave previous rooms
        socket.rooms.forEach(room => {
          if (room !== socket.id) {
            socket.leave(room);
          }
        });

        // Join new room
        socket.join(`app:${appId}`);
        socket.currentAppId = appId;

        // Track users in room
        if (!appRooms.has(appId)) {
          appRooms.set(appId, new Set());
        }
        appRooms.get(appId).add({
          socketId: socket.id,
          user: socket.user,
          joinedAt: new Date()
        });

        // Notify others in room
        socket.to(`app:${appId}`).emit('user-joined', {
          user: socket.user,
          timestamp: new Date().toISOString()
        });

        // Send current collaborators to new user
        const collaborators = Array.from(appRooms.get(appId) || [])
          .filter(c => c.socketId !== socket.id)
          .map(c => c.user);

        socket.emit('joined-app', {
          app: {
            id: app.id,
            name: app.name,
            owner: app.user,
          },
          collaborators,
          yourRole: app.userId === socket.user.id ? 'owner' : 
            app.collaborators.find(c => c.userId === socket.user.id)?.role || 'viewer'
        });

        // Log activity
        await prisma.activity.create({
          data: {
            type: 'USER_LOGIN',
            description: `${socket.user.name} joined the app`,
            userId: socket.user.id,
            appId,
          }
        });

      } catch (error) {
        console.error('Join app error:', error);
        socket.emit('error', { message: 'Failed to join app' });
      }
    });

    // Code changes
    socket.on('code-change', async (data) => {
      try {
        const { appId, filePath, content, cursorPosition } = data;

        if (socket.currentAppId !== appId) {
          socket.emit('error', { message: 'Not in app room' });
          return;
        }

        // Broadcast to other users in room
        socket.to(`app:${appId}`).emit('code-updated', {
          filePath,
          content,
          cursorPosition,
          user: socket.user,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('Code change error:', error);
      }
    });

    // Cursor position
    socket.on('cursor-move', (data) => {
      const { appId, filePath, position } = data;
      
      if (socket.currentAppId === appId) {
        socket.to(`app:${appId}`).emit('cursor-moved', {
          user: socket.user,
          filePath,
          position,
          timestamp: new Date().toISOString()
        });
      }
    });

    // Chat messages
    socket.on('send-message', async (data) => {
      try {
        const { appId, message, type = 'text' } = data;

        if (socket.currentAppId !== appId) {
          socket.emit('error', { message: 'Not in app room' });
          return;
        }

        // Broadcast to all users in room including sender
        io.to(`app:${appId}`).emit('message-received', {
          id: Date.now().toString(),
          user: socket.user,
          message,
          type,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('Send message error:', error);
      }
    });

    // AI generation request
    socket.on('request-generation', async (data) => {
      try {
        const { appId, prompt } = data;

        // Notify others that generation started
        socket.to(`app:${appId}`).emit('generation-started', {
          user: socket.user,
          prompt,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error('Generation request error:', error);
      }
    });

    // AI generation progress
    socket.on('generation-progress', (data) => {
      const { appId, progress, status, message } = data;
      
      io.to(`app:${appId}`).emit('generation-updated', {
        progress,
        status,
        message,
        timestamp: new Date().toISOString()
      });
    });

    // Leave app
    socket.on('leave-app', async (appId) => {
      await handleLeaveApp(socket, appId);
    });

    // Disconnect
    socket.on('disconnect', async () => {
      console.log(`🔌 User disconnected: ${socket.user.name} (${socket.id})`);
      
      if (socket.currentAppId) {
        await handleLeaveApp(socket, socket.currentAppId);
      }
    });
  });

  console.log('✅ WebSocket server initialized');
  return io;
}

async function handleLeaveApp(socket, appId) {
  try {
    socket.leave(`app:${appId}`);

    // Remove from room tracking
    if (appRooms.has(appId)) {
      const room = appRooms.get(appId);
      for (const entry of room) {
        if (entry.socketId === socket.id) {
          room.delete(entry);
          break;
        }
      }
      
      if (room.size === 0) {
        appRooms.delete(appId);
      }
    }

    // Notify others
    socket.to(`app:${appId}`).emit('user-left', {
      user: socket.user,
      timestamp: new Date().toISOString()
    });

    socket.currentAppId = null;

  } catch (error) {
    console.error('Leave app error:', error);
  }
}

function getIO() {
  if (!io) {
    throw new Error('WebSocket not initialized');
  }
  return io;
}

function broadcastToApp(appId, event, data) {
  if (io) {
    io.to(`app:${appId}`).emit(event, data);
  }
}

module.exports = {
  initializeWebSocket,
  getIO,
  broadcastToApp
};

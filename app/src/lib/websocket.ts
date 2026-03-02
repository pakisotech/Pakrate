import { io, Socket } from 'socket.io-client';
import { getToken } from './api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001';

let socket: Socket | null = null;

export function initializeSocket(): Socket {
  if (socket) return socket;

  const token = getToken();
  
  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('🔌 WebSocket connected');
  });

  socket.on('disconnect', () => {
    console.log('🔌 WebSocket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function joinApp(appId: string): void {
  if (socket) {
    socket.emit('join-app', appId);
  }
}

export function leaveApp(appId: string): void {
  if (socket) {
    socket.emit('leave-app', appId);
  }
}

export function sendCodeChange(appId: string, filePath: string, content: string, cursorPosition?: any): void {
  if (socket) {
    socket.emit('code-change', { appId, filePath, content, cursorPosition });
  }
}

export function sendCursorMove(appId: string, filePath: string, position: any): void {
  if (socket) {
    socket.emit('cursor-move', { appId, filePath, position });
  }
}

export function sendMessage(appId: string, message: string, type = 'text'): void {
  if (socket) {
    socket.emit('send-message', { appId, message, type });
  }
}

// Event listeners
export function onCodeUpdated(callback: (data: any) => void): void {
  socket?.on('code-updated', callback);
}

export function onCursorMoved(callback: (data: any) => void): void {
  socket?.on('cursor-moved', callback);
}

export function onMessageReceived(callback: (data: any) => void): void {
  socket?.on('message-received', callback);
}

export function onUserJoined(callback: (data: any) => void): void {
  socket?.on('user-joined', callback);
}

export function onUserLeft(callback: (data: any) => void): void {
  socket?.on('user-left', callback);
}

export function onJoinedApp(callback: (data: any) => void): void {
  socket?.on('joined-app', callback);
}

export function onGenerationStarted(callback: (data: any) => void): void {
  socket?.on('generation-started', callback);
}

export function onGenerationUpdated(callback: (data: any) => void): void {
  socket?.on('generation-updated', callback);
}

// Remove listeners
export function removeAllListeners(): void {
  socket?.removeAllListeners();
}

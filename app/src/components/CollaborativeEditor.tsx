import { useEffect, useState, useRef, useCallback } from 'react';
import { 
  initializeSocket, joinApp, leaveApp, sendCodeChange, sendCursorMove,
  onCodeUpdated, onCursorMoved, onUserJoined, onUserLeft, onJoinedApp,
  removeAllListeners, getSocket
} from '@/lib/websocket';
import { MessageSquare, Send, X } from 'lucide-react';

interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  cursor?: { line: number; ch: number };
  color: string;
}

interface ChatMessage {
  id: string;
  user: Collaborator;
  message: string;
  timestamp: string;
}

const COLORS = ['#39FF14', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF6B6B'];

interface CollaborativeEditorProps {
  appId: string;
  filePath: string;
  initialContent: string;
  onChange: (content: string) => void;
}

export default function CollaborativeEditor({ 
  appId, 
  filePath, 
  initialContent,
  onChange 
}: CollaborativeEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [cursors, setCursors] = useState<Record<string, { line: number; ch: number }>>({});
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const colorMap = useRef<Record<string, string>>({});

  useEffect(() => {
    // Initialize WebSocket
    initializeSocket();

    // Set up event listeners
    onJoinedApp((data) => {
      console.log('Joined app:', data);
      // Assign colors to collaborators
      data.collaborators?.forEach((c: Collaborator, i: number) => {
        if (!colorMap.current[c.id]) {
          colorMap.current[c.id] = COLORS[i % COLORS.length];
        }
      });
      setCollaborators(data.collaborators || []);
    });

    onUserJoined((data) => {
      console.log('User joined:', data);
      if (!colorMap.current[data.user.id]) {
        const colorIndex = Object.keys(colorMap.current).length % COLORS.length;
        colorMap.current[data.user.id] = COLORS[colorIndex];
      }
      setCollaborators(prev => [...prev, { ...data.user, color: colorMap.current[data.user.id] }]);
    });

    onUserLeft((data) => {
      console.log('User left:', data);
      setCollaborators(prev => prev.filter(c => c.id !== data.user.id));
      setCursors(prev => {
        const newCursors = { ...prev };
        delete newCursors[data.user.id];
        return newCursors;
      });
    });

    onCodeUpdated((data) => {
      if (data.filePath === filePath) {
        setContent(data.content);
        onChange(data.content);
      }
    });

    onCursorMoved((data) => {
      if (data.filePath === filePath) {
        setCursors(prev => ({
          ...prev,
          [data.user.id]: data.position
        }));
      }
    });

    // Join the app room
    joinApp(appId);

    return () => {
      leaveApp(appId);
      removeAllListeners();
    };
  }, [appId, filePath]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    onChange(newContent);
    
    // Send change to collaborators
    const cursorPosition = e.target.selectionStart;
    sendCodeChange(appId, filePath, newContent, { position: cursorPosition });
  }, [appId, filePath, onChange]);

  const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const position = getCursorPosition(target);
    sendCursorMove(appId, filePath, position);
  }, [appId, filePath]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const position = getCursorPosition(target);
    sendCursorMove(appId, filePath, position);
  }, [appId, filePath]);

  const getCursorPosition = (textarea: HTMLTextAreaElement) => {
    const text = textarea.value;
    const pos = textarea.selectionStart;
    const lines = text.substring(0, pos).split('\n');
    return {
      line: lines.length,
      ch: lines[lines.length - 1].length
    };
  };

  const sendChatMessage = () => {
    if (!newMessage.trim()) return;
    
    const socket = getSocket();
    if (socket) {
      socket.emit('send-message', { 
        appId, 
        message: newMessage,
        type: 'text'
      });
      
      // Add message locally
      const message: ChatMessage = {
        id: Date.now().toString(),
        user: { id: 'me', name: 'You', email: '', color: '#39FF14' },
        message: newMessage,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      socket.on('message-received', (data: ChatMessage) => {
        setMessages(prev => [...prev, data]);
      });
    }
    
    return () => {
      socket?.off('message-received');
    };
  }, []);

  return (
    <div className="relative h-full flex">
      {/* Editor */}
      <div className="flex-1 relative">
        {/* Collaborators Bar */}
        <div className="flex items-center justify-between p-3 border-b border-white/[0.08] bg-[#0E1322]">
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#A7B1C8]">{filePath}</span>
            <span className="text-xs text-[#39FF14]">● Live</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {collaborators.map((c) => (
                <div
                  key={c.id}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white border-2 border-[#0E1322]"
                  style={{ backgroundColor: c.color || colorMap.current[c.id] }}
                  title={c.name}
                >
                  {c.name.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowChat(!showChat)}
              className={`p-2 rounded-lg transition-colors ${showChat ? 'bg-[#39FF14]/20 text-[#39FF14]' : 'text-[#A7B1C8] hover:text-[#F4F6FF]'}`}
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Code Editor */}
        <div className="relative flex-1">
          <textarea
            ref={editorRef}
            value={content}
            onChange={handleChange}
            onKeyUp={handleKeyUp}
            onClick={handleClick}
            className="w-full h-[calc(100vh-300px)] bg-[#070A12] text-[#F4F6FF] font-mono text-sm p-4 resize-none outline-none"
            spellCheck={false}
          />
          
          {/* Remote Cursors Overlay */}
          {Object.entries(cursors).map(([userId, pos]) => {
            const collaborator = collaborators.find(c => c.id === userId);
            if (!collaborator) return null;
            
            return (
              <div
                key={userId}
                className="absolute pointer-events-none"
                style={{
                  top: `${pos.line * 20 + 16}px`,
                  left: `${pos.ch * 8 + 16}px`,
                }}
              >
                <div
                  className="w-0.5 h-5"
                  style={{ backgroundColor: collaborator.color }}
                />
                <span
                  className="absolute -top-5 left-0 px-2 py-0.5 rounded text-xs text-white whitespace-nowrap"
                  style={{ backgroundColor: collaborator.color }}
                >
                  {collaborator.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat Panel */}
      {showChat && (
        <div className="w-80 border-l border-white/[0.08] bg-[#0E1322] flex flex-col">
          <div className="flex items-center justify-between p-3 border-b border-white/[0.08]">
            <h4 className="font-medium text-[#F4F6FF]">Team Chat</h4>
            <button 
              onClick={() => setShowChat(false)}
              className="text-[#A7B1C8] hover:text-[#F4F6FF]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 ? (
              <p className="text-center text-[#A7B1C8] text-sm">No messages yet</p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-xs font-medium"
                      style={{ color: msg.user.color || '#39FF14' }}
                    >
                      {msg.user.name}
                    </span>
                    <span className="text-xs text-[#A7B1C8]">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-[#F4F6FF]">{msg.message}</p>
                </div>
              ))
            )}
          </div>
          
          <div className="p-3 border-t border-white/[0.08]">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-[#F4F6FF] placeholder:text-[#A7B1C8]/50 outline-none focus:border-[#39FF14]/40"
              />
              <button
                onClick={sendChatMessage}
                className="p-2 rounded-lg bg-[#39FF14] text-[#070A12] hover:bg-[#39FF14]/90"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

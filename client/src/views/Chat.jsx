import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { MessageCircle, Send, Paperclip } from 'lucide-react';
import { api } from '../services/api';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60)    return `${s}s ago`;
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(date).toLocaleDateString();
}

export default function Chat() {
  const { user } = useSelector((s) => s.auth);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv]       = useState(null);
  const [messages, setMessages]           = useState([]);
  const [input, setInput]                 = useState('');
  const [sending, setSending]             = useState(false);
  const [onlineUsers, setOnlineUsers]     = useState([]);
  const [typing, setTyping]               = useState(false);
  const socketRef                         = useRef(null);
  const messagesEndRef                    = useRef(null);
  const typingTimeoutRef                  = useRef(null);

  // Load conversations
  useEffect(() => {
    api.get('/chat/conversations').then(({ data }) => {
      setConversations(data?.data || data || []);
    }).catch(() => {});
  }, []);

  // Socket.IO connection
  useEffect(() => {
    const token = localStorage.getItem('skillsphere_access_token');
    if (!token) return;

    const socket = io(SERVER_URL, {
      auth: { token },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('online_users', (users) => setOnlineUsers(users || []));
    socket.on('user_online',  (uid)   => setOnlineUsers((prev) => [...new Set([...prev, uid])]));
    socket.on('user_offline', (uid)   => setOnlineUsers((prev) => prev.filter((id) => id !== uid)));

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('typing', ({ userId }) => {
      if (userId !== user?.id) setTyping(true);
    });
    socket.on('stop_typing', () => setTyping(false));

    return () => { socket.disconnect(); };
  }, [user?.id]);

  // Load messages when conversation changes
  useEffect(() => {
    if (!activeConv) return;
    let cancelled = false;
    api.get(`/chat/conversations/${activeConv._id}/messages`).then(({ data }) => {
      if (!cancelled) setMessages(data?.data || data || []);
    }).catch(() => { if (!cancelled) setMessages([]); });
    socketRef.current?.emit('join_conversation', activeConv._id);
    return () => {
      cancelled = true;
      socketRef.current?.emit('leave_conversation', activeConv._id);
    };
  }, [activeConv?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || !activeConv || sending) return;
    setInput('');
    setSending(true);
    try {
      const { data } = await api.post(`/chat/conversations/${activeConv._id}/messages`, { content: text });
      const message = data?.data || data;
      setMessages((prev) => [...prev, message]);
      socketRef.current?.emit('send_message', { conversationId: activeConv._id, message });
    } catch { /* silent */ }
    finally { setSending(false); }
  };

  const handleTyping = () => {
    socketRef.current?.emit('typing', { conversationId: activeConv?._id });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('stop_typing', { conversationId: activeConv?._id });
    }, 1500);
  };

  const otherUser = (conv) => conv.participants?.find((p) => p._id !== user?.id);
  const isOnline  = (uid)  => onlineUsers.includes(uid);

  return (
    <div className="flex h-[calc(100vh-100px)] overflow-hidden rounded-xl border border-white/8">

      {/* ── Conversation list ── */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-white/8 bg-[#18181b]">
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
          <h2 className="font-bold text-white">Conversations</h2>
          {onlineUsers.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="px-4 py-6 text-xs text-slate-500">
              No conversations yet. Visit a course or job to message someone.
            </div>
          ) : (
            conversations.map((conv) => {
              const other = otherUser(conv);
              const online = other ? isOnline(other._id) : false;
              return (
                <button
                  key={conv._id}
                  onClick={() => setActiveConv(conv)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                    activeConv?._id === conv._id ? 'bg-indigo-500/15' : 'hover:bg-white/4'
                  }`}
                >
                  <div className="relative">
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-500 text-sm font-bold text-white">
                      {other?.name?.[0] || '?'}
                    </div>
                    {online && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#18181b]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{other?.name || 'Unknown'}</p>
                    <p className="truncate text-xs text-slate-500">{other?.role || ''}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ── Chat panel ── */}
      {activeConv ? (
        <div className="flex flex-1 flex-col bg-[#0d0d0f]">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/8 px-5 py-3">
            {(() => {
              const other  = otherUser(activeConv);
              const online = other ? isOnline(other._id) : false;
              return (
                <>
                  <div className="relative">
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-500 text-sm font-bold text-white">
                      {other?.name?.[0] || '?'}
                    </div>
                    {online && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0d0d0f]" />}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{other?.name}</p>
                    <p className="text-xs text-slate-500">{other?.role}</p>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 px-5 py-4">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
                <MessageCircle size={40} className="mb-3 text-slate-700" />
                <p>Start the conversation 👋</p>
              </div>
            )}
            {messages.map((msg, i) => {
              const isMe = msg.sender === user?.id || msg.sender?._id === user?.id;
              return (
                <div key={i} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isMe && (
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-500 text-xs font-bold text-white">
                      {msg.senderName?.[0] || '?'}
                    </div>
                  )}
                  <div className={`max-w-[70%] rounded-xl px-4 py-2.5 text-sm ${
                    isMe
                      ? 'bg-indigo-500 text-white rounded-tr-sm'
                      : 'bg-[#18181b] border border-white/8 text-slate-200 rounded-tl-sm'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className={`mt-1 text-right text-[10px] ${isMe ? 'text-indigo-200' : 'text-slate-600'}`}>
                      {timeAgo(msg.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
            {typing && (
              <div className="flex gap-2">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#18181b] border border-white/8 text-xs">...</div>
                <div className="rounded-xl bg-[#18181b] border border-white/8 px-4 py-2.5 text-slate-500 text-sm">
                  typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/8 flex items-center gap-3 px-4 py-3">
            <button className="text-slate-500 hover:text-slate-300 transition">
              <Paperclip size={18} />
            </button>
            <input
              className="flex-1 rounded-xl border border-white/10 bg-[#18181b] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => { setInput(e.target.value); handleTyping(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-40 transition"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center text-slate-500 bg-[#0d0d0f]">
          <MessageCircle size={48} className="mb-4 text-slate-700" />
          <p className="font-semibold text-slate-400">Select a conversation to start messaging</p>
          <p className="mt-1 text-xs text-slate-600">Powered by Socket.IO with typing indicators &amp; presence</p>
        </div>
      )}
    </div>
  );
}

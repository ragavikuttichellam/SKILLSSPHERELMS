import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Sparkles, Bot, Code2, FileText, BriefcaseBusiness,
  Map, Send, ChevronRight
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api } from '../services/api';

const MODES = [
  { key: 'doubt',     label: 'Doubt Solver',     icon: Bot,             placeholder: 'Ask any technical or conceptual question...' },
  { key: 'code',      label: 'Code Assistant',   icon: Code2,           placeholder: 'Paste your code or describe a problem...' },
  { key: 'resume',    label: 'Resume Reviewer',  icon: FileText,        placeholder: 'Paste your resume text for feedback...' },
  { key: 'interview', label: 'Interview Prep',   icon: BriefcaseBusiness, placeholder: 'Enter a role or topic for interview questions...' },
  { key: 'roadmap',   label: 'Roadmap',          icon: Map,             placeholder: 'Enter your goal, e.g. "Become a data engineer"...' },
  { key: 'career',    label: 'Career',           icon: Sparkles,        placeholder: 'Ask about career decisions, salary, job search...' },
];

const API_ENDPOINT = {
  doubt:     '/ai/chat',
  code:      '/ai/chat',
  resume:    '/ai/resume/analyze',
  interview: '/ai/interview/questions',
  roadmap:   '/ai/career-roadmap',
  career:    '/ai/chat',
};

const MODEL_LABELS = ['GPT-5.2', 'Claude', 'Gemini'];

export default function AiAssistant() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector((s) => s.auth);

  const initialMode = searchParams.get('mode') || 'doubt';
  const [activeMode, setActiveMode] = useState(
    MODES.find((m) => m.key === initialMode) ? initialMode : 'doubt'
  );

  const [sessions, setSessions]     = useState({});  // { modeKey: [ {role, text, time} ] }
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [chatId, setChatId]         = useState('');
  const [modelIdx, setModelIdx]     = useState(0);
  const messagesEndRef               = useRef(null);

  const mode     = MODES.find((m) => m.key === activeMode);
  const messages = sessions[activeMode] || [];

  // Load existing chat history on mount
  useEffect(() => {
    let cancelled = false;
    api.get('/ai/chats').then(({ data }) => {
      const latest = data[0];
      if (!cancelled && latest) {
        setChatId(latest._id);
        setSessions((prev) => ({
          ...prev,
          doubt: latest.messages.map((m) => ({
            role: m.role === 'assistant' ? 'ai' : m.role,
            text: m.content,
            time: new Date(m.createdAt || Date.now()).toLocaleTimeString(),
          })),
        }));
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setSearchParams(activeMode !== 'doubt' ? { mode: activeMode } : {});
  }, [activeMode]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setLoading(true);

    // Add user message
    const userMsg = { role: 'user', text, time: new Date().toLocaleTimeString() };
    setSessions((prev) => ({
      ...prev,
      [activeMode]: [...(prev[activeMode] || []), userMsg],
    }));

    try {
      let aiText = '';

      if (activeMode === 'doubt' || activeMode === 'code' || activeMode === 'career') {
        const { data } = await api.post('/ai/chat', { message: text, chatId });
        setChatId(data.chatId);
        aiText = data.answer;
      } else if (activeMode === 'resume') {
        const { data } = await api.post('/ai/resume/analyze', { resumeText: text });
        aiText = data.analysis + (data.score != null ? `\n\n**ATS Score: ${data.score}/100**` : '');
      } else if (activeMode === 'interview') {
        const { data } = await api.post('/ai/interview/questions', { role: text, skills: '' });
        aiText = data.questions;
      } else if (activeMode === 'roadmap') {
        const { data } = await api.post('/ai/career-roadmap', { goal: text });
        aiText = data.roadmap;
      }

      setSessions((prev) => ({
        ...prev,
        [activeMode]: [
          ...(prev[activeMode] || []),
          { role: 'ai', text: aiText || 'No response received.', time: new Date().toLocaleTimeString() },
        ],
      }));
    } catch (err) {
      setSessions((prev) => ({
        ...prev,
        [activeMode]: [
          ...(prev[activeMode] || []),
          { role: 'ai', text: `Error: ${err.response?.data?.message || 'AI request failed.'}`, time: new Date().toLocaleTimeString() },
        ],
      }));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setSessions((prev) => ({ ...prev, [activeMode]: [] }));
    if (activeMode === 'doubt' || activeMode === 'code' || activeMode === 'career') {
      setChatId('');
    }
  };

  return (
    <div className="flex h-[calc(100vh-100px)] gap-0 overflow-hidden rounded-xl border border-white/8">

      {/* ── Sidebar ── */}
      <aside className="flex w-52 shrink-0 flex-col border-r border-white/8 bg-[#18181b]">
        <div className="px-4 pt-4 pb-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">Modes</p>
        </div>
        <nav className="flex-1 space-y-0.5 px-2">
          {MODES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveMode(key)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeMode === key
                  ? 'bg-violet-600/20 text-violet-300'
                  : 'text-slate-400 hover:bg-white/6 hover:text-white'
              }`}
            >
              <Icon size={15} className={activeMode === key ? 'text-violet-400' : ''} />
              {label}
            </button>
          ))}
        </nav>

        <div className="border-t border-white/8 px-4 py-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">Recent sessions</p>
          {messages.length === 0 ? (
            <p className="text-xs text-slate-600">No history</p>
          ) : (
            <p className="truncate text-xs text-slate-500">
              {messages.find((m) => m.role === 'ai')?.text?.slice(0, 40) || '...'}
            </p>
          )}
        </div>
      </aside>

      {/* ── Main chat panel ── */}
      <div className="flex flex-1 flex-col bg-[#0d0d0f]">

        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
          <div className="flex items-center gap-2">
            {(() => { const Icon = mode.icon; return <Icon size={16} className="text-violet-400" />; })()}
            <h2 className="font-bold text-white">{mode.label}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-white/10 text-xs overflow-hidden">
              {MODEL_LABELS.map((m, i) => (
                <button
                  key={m}
                  onClick={() => setModelIdx(i)}
                  className={`px-3 py-1.5 transition ${modelIdx === i ? 'bg-violet-600 text-white' : 'text-slate-400 hover:bg-white/6'}`}
                >
                  {m}
                </button>
              ))}
            </div>
            {messages.length > 0 && (
              <button onClick={clearChat} className="text-xs text-slate-500 hover:text-slate-300 transition">
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-violet-600/20">
                <Sparkles size={32} className="text-violet-400" />
              </div>
              <h3 className="text-xl font-black text-white">How can I help, {user?.name?.split(' ')[0]}?</h3>
              <p className="mt-2 text-sm text-slate-500">{mode.placeholder}</p>

              {/* Quick prompts */}
              {activeMode === 'doubt' && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['What is React?', 'Java roadmap', 'MERN interview questions', 'Explain async/await'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setInput(p)}
                      className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:bg-white/6 hover:text-white transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
              {activeMode === 'interview' && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['MERN Stack Developer', 'Data Scientist', 'DevOps Engineer', 'React Frontend Developer'].map((p) => (
                    <button key={p} onClick={() => setInput(p)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:bg-white/6 hover:text-white transition">{p}</button>
                  ))}
                </div>
              )}
              {activeMode === 'roadmap' && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['Full stack engineer', 'ML engineer', 'DevOps architect', 'Frontend developer'].map((p) => (
                    <button key={p} onClick={() => setInput(p)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:bg-white/6 hover:text-white transition">{p}</button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                msg.role === 'user' ? 'bg-violet-600' : 'bg-[#18181b] border border-white/10'
              }`}>
                {msg.role === 'user'
                  ? (user?.name?.[0] || 'U')
                  : <Sparkles size={14} className="text-violet-400" />}
              </div>

              {/* Bubble */}
              <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-violet-600/20 text-white'
                  : 'bg-[#18181b] border border-white/8 text-slate-200'
              }`}>
                <div className="flex items-center justify-between gap-6 mb-1">
                  <span className="text-xs font-semibold text-slate-500">
                    {msg.role === 'user' ? 'You' : MODEL_LABELS[modelIdx]}
                  </span>
                  <span className="text-xs text-slate-600">{msg.time}</span>
                </div>
                {msg.role === 'ai' ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#18181b] border border-white/10">
                <Sparkles size={14} className="text-violet-400 animate-pulse" />
              </div>
              <div className="rounded-xl border border-white/8 bg-[#18181b] px-4 py-3 text-sm text-slate-400">
                <span className="inline-flex gap-1">
                  <span className="animate-bounce" style={{ animationDelay: '0ms' }}>●</span>
                  <span className="animate-bounce" style={{ animationDelay: '150ms' }}>●</span>
                  <span className="animate-bounce" style={{ animationDelay: '300ms' }}>●</span>
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="border-t border-white/8 px-4 py-3">
          <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-[#18181b] px-4 py-3">
            <textarea
              className="flex-1 resize-none bg-transparent text-sm text-white outline-none placeholder:text-slate-600 max-h-32"
              placeholder={mode.placeholder}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
              }}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 transition"
            >
              <Send size={14} />
            </button>
          </div>
          <p className="mt-1.5 text-center text-[10px] text-slate-600">
            AI can make mistakes. Always verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}
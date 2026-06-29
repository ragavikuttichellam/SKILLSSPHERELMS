// client/src/pages/ai/AIAssistant.jsx
// Matches video: Left sidebar (modes + recent sessions), center chat, top model selector
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Brain, Code2, FileText, Mic, Map, Briefcase,
  Send, Loader2, Sparkles, ChevronDown, User, Bot,
  RotateCcw, Copy, Check
} from 'lucide-react';
import { api } from '../../services/api';

const MODES = [
  { id: 'doubt', icon: Brain, label: 'Doubt Solver', placeholder: 'Ask any technical or conceptual question...', system: 'You are a patient technical tutor. Explain concepts clearly with examples.' },
  { id: 'code', icon: Code2, label: 'Code Assistant', placeholder: 'Paste your code or describe what you need...', system: 'You are an expert programmer. Help debug, optimize, and write clean code.' },
  { id: 'resume', icon: FileText, label: 'Resume Reviewer', placeholder: 'Paste your resume or describe your experience...', system: 'You are a professional resume coach. Give actionable, ATS-friendly feedback.' },
  { id: 'interview', icon: Mic, label: 'Interview Prep', placeholder: 'Which role or topic do you want to prepare for?', system: 'You are an expert interviewer. Generate relevant questions and provide model answers.' },
  { id: 'roadmap', icon: Map, label: 'Roadmap', placeholder: 'What skill or career path do you want a roadmap for?', system: 'You are a career counselor. Build structured, actionable learning roadmaps.' },
  { id: 'career', icon: Briefcase, label: 'Career', placeholder: 'Ask about career advice, salary, growth paths...', system: 'You are a tech career advisor with deep industry knowledge.' },
];

const MODEL_OPTIONS = ['GPT-5.2', 'Claude', 'Gemini'];

function ModelSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:border-white/20">
        {value} <ChevronDown size={12} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 w-36 rounded-xl border border-white/10 bg-[#0d0e1a] shadow-xl overflow-hidden">
          {MODEL_OPTIONS.map(m => (
            <button key={m} onClick={() => { onChange(m); setOpen(false); }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white">
              {m} {value === m && <Check size={11} className="text-indigo-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Message({ msg }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';

  const copyText = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Basic markdown: code blocks
  const renderContent = (text) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.split('\n');
        const lang = lines[0].replace('```', '').trim();
        const code = lines.slice(1, -1).join('\n');
        return (
          <div key={i} className="my-2 overflow-hidden rounded-lg border border-white/10">
            <div className="flex items-center justify-between bg-white/5 px-3 py-1.5">
              <span className="text-xs text-slate-400">{lang || 'code'}</span>
              <button onClick={copyText} className="text-xs text-slate-400 hover:text-white">
                {copied ? <Check size={11} /> : <Copy size={11} />}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs text-slate-200 leading-6 font-mono">{code}</pre>
          </div>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
        isUser ? 'bg-indigo-500/20 text-indigo-300' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
      }`}>
        {isUser ? <User size={14} /> : <Sparkles size={14} />}
      </div>

      {/* Bubble */}
      <div className={`group relative max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-7 ${
        isUser
          ? 'rounded-tr-sm bg-indigo-500/20 text-slate-200'
          : 'rounded-tl-sm bg-[#0d0e1a] text-slate-300'
      }`}>
        <div className="whitespace-pre-wrap">{renderContent(msg.content)}</div>
        {!isUser && (
          <button onClick={copyText}
            className="absolute -bottom-5 right-0 hidden items-center gap-1 text-[10px] text-slate-500 hover:text-white group-hover:flex">
            {copied ? <><Check size={9} /> Copied</> : <><Copy size={9} /> Copy</>}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AIAssistant() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') || 'doubt';

  const [activeMode, setActiveMode] = useState(MODES.find(m => m.id === initialMode) || MODES[0]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('Claude');
  const [sessions, setSessions] = useState([]);
  const bottomRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        messages: [...messages, userMsg],
        mode: activeMode.id,
        model: model.toLowerCase(),
        systemPrompt: activeMode.system,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || data.message }]);
    } catch (err) {
      const errMsg = err.response?.status === 429
        ? 'API quota exceeded. Switching to fallback model...'
        : err.response?.data?.message || 'Something went wrong. Please try again.';
      setMessages(prev => [...prev, { role: 'assistant', content: errMsg }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    if (messages.length > 0) {
      setSessions(prev => [{ mode: activeMode.label, preview: messages[0]?.content?.slice(0, 40) }, ...prev.slice(0, 9)]);
    }
    setMessages([]);
  };

  return (
    <div className="flex h-[calc(100vh-56px)]">
      {/* ── Left Sidebar ── */}
      <aside className="hidden w-48 shrink-0 flex-col border-r border-white/8 bg-[#08090f] md:flex">
        <div className="p-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Modes</p>
          <div className="space-y-0.5">
            {MODES.map(mode => {
              const Icon = mode.icon;
              const active = activeMode.id === mode.id;
              return (
                <button key={mode.id} onClick={() => { setActiveMode(mode); clearChat(); }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                    active ? 'bg-indigo-500/15 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}>
                  <Icon size={13} className={active ? 'text-indigo-400' : 'text-slate-500'} />
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {sessions.length > 0 && (
          <div className="border-t border-white/8 p-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Recent Sessions</p>
            <div className="space-y-1">
              {sessions.map((s, i) => (
                <div key={i} className="rounded-lg px-2 py-1.5 text-[10px] text-slate-500 hover:bg-white/5 cursor-pointer">
                  <p className="font-medium text-slate-400">{s.mode}</p>
                  <p className="truncate">{s.preview}...</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {sessions.length === 0 && (
          <div className="px-4 text-[10px] text-slate-600">No history</div>
        )}
      </aside>

      {/* ── Main Chat Area ── */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Chat header */}
        <div className="flex items-center justify-between border-b border-white/8 bg-[#08090f] px-5 py-3">
          <div className="flex items-center gap-2">
            <activeMode.icon size={16} className="text-indigo-400" />
            <h2 className="font-bold text-white text-sm">{activeMode.label}</h2>
          </div>
          <div className="flex items-center gap-2">
            <ModelSelector value={model} onChange={setModel} />
            {messages.length > 0 && (
              <button onClick={clearChat} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
                <RotateCcw size={12} /> New chat
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-500/10 mb-4">
                <activeMode.icon size={28} className="text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold text-white">{activeMode.label}</h3>
              <p className="mt-2 max-w-sm text-sm text-slate-400">{activeMode.placeholder}</p>

              {/* Quick prompts */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {getQuickPrompts(activeMode.id).map(p => (
                  <button key={p} onClick={() => setInput(p)}
                    className="rounded-full border border-white/10 px-4 py-2 text-xs text-slate-400 hover:border-indigo-400/30 hover:text-white transition">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => <Message key={i} msg={msg} />)}

          {loading && (
            <div className="flex gap-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
                <Sparkles size={14} className="text-white" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-[#0d0e1a] px-4 py-3">
                <div className="flex gap-1">
                  {[0,1,2].map(i => (
                    <div key={i} className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <span className="text-xs text-slate-500">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-white/8 bg-[#08090f] p-4">
          <div className="flex items-end gap-3 rounded-xl border border-white/10 bg-[#0d0e1a] px-4 py-3 focus-within:border-indigo-500/50">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={activeMode.placeholder}
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-white placeholder-slate-500 outline-none leading-6 max-h-32"
              style={{ fieldSizing: 'content' }}
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-600">
            AI can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}

function getQuickPrompts(modeId) {
  const prompts = {
    doubt: ['Explain React hooks', 'What is Big O notation?', 'How does JWT work?'],
    code: ['Review my code', 'Fix this bug', 'Optimize this function'],
    resume: ['Review my resume', 'Improve my summary', 'What skills should I add?'],
    interview: ['React interview questions', 'System design question', 'Tell me about yourself'],
    roadmap: ['Become a fullstack dev', 'Learn machine learning', 'Get into FAANG'],
    career: ['Negotiate salary', 'Switch from non-CS to tech', 'SDE vs PM career'],
  };
  return prompts[modeId] || [];
}
import React, { useState, useRef, useEffect } from 'react';
import { coachChatStream } from '../groqService.ts';
import { Message, AIConfig } from '../types.ts';

interface VirtualCoachProps {
  config: AIConfig;
}

const STORAGE_KEY = 'nutriai_coach_history';

const VirtualCoach: React.FC<VirtualCoachProps> = ({ config }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getGreeting = (): Message => ({
    role: 'model',
    text: "Welcome back to your NutriAI Clinical session. I am your AI-powered Clinical Expert, utilizing Llama-3 nodes for zero-latency guidance. How can I assist your health journey today?",
    timestamp: new Date()
  });

  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
      } catch (e) { setMessages([getGreeting()]); }
    } else { setMessages([getGreeting()]); }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMessage: Message = { role: 'user', text, timestamp: new Date() };
    const history = messages.map(m => ({ role: m.role, content: m.text }));

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const stream = coachChatStream(history, text, config);
      let fullResponse = '';
      
      setMessages(prev => [...prev, { role: 'model', text: '', timestamp: new Date() }]);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const next = [...prev];
          next[next.length - 1].text = fullResponse;
          return next;
        });
      }
    } catch (error: any) {
      console.error("LPU Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: `System Error: ${error.message}`, timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-14rem)] min-h-[600px] animate-in slide-in-from-bottom-8 duration-700">
      <div className="bg-slate-900 text-white rounded-t-3xl p-6 flex items-center justify-between border-b border-white/10 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-emerald-500/30">🧬</div>
          <div>
            <h2 className="font-bold text-lg leading-none mb-1">AI Virtual Coach</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Active Inference Engine</span>
            </div>
          </div>
        </div>
        <button onClick={() => { setMessages([getGreeting()]); localStorage.removeItem(STORAGE_KEY); }} className="text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest">Reset Session</button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-white border-x border-slate-200 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`p-6 rounded-[2rem] shadow-sm max-w-[85%] ${m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none'}`}>
              <div className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{m.text}</div>
            </div>
          </div>
        ))}
        {isTyping && <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest animate-pulse ml-4">Inference engine active...</div>}
      </div>

      <div className="bg-white rounded-b-3xl border border-slate-200 p-6 shadow-inner">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="flex gap-4">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} disabled={isTyping} placeholder="Ask your clinical nutrition expert..." className="flex-1 bg-slate-50 border border-slate-200 px-8 py-5 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold" />
          <button type="submit" disabled={!input.trim() || isTyping} className="bg-slate-900 text-white px-10 rounded-2xl font-black transition-all hover:bg-black shadow-lg shadow-slate-200">Send</button>
        </form>
      </div>
    </div>
  );
};

export default VirtualCoach;
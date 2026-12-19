import React, { useState } from 'react';
import { Bot, MessageSquareText, Send, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';
import { Badge } from './UI';

const QUICK_PROMPTS = [
  'Explain my predicted salary',
  'What are my biggest skill gaps?',
  'Suggest project ideas',
  'How should I prepare for interviews?',
];

export function AssistantWidget({ latestPredictionId = null }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('demo_rule_based');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hello! I'm the CampusIQ Placement Assistant. Ask me to explain your predicted salary, pinpoint skill gaps, suggest projects, or map out interview prep.",
    },
  ]);

  const sendMessage = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: content }]);
    setLoading(true);
    try {
      const res = await api.assistantChat(content, latestPredictionId);
      setMode(res.mode);
      setMessages((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Unable to respond right now: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald to-emerald-deep border border-emerald/50 shadow-emerald flex items-center justify-center text-obsidian hover:scale-105 transition-transform"
        aria-label="Toggle AI Placement Assistant"
      >
        {open ? <X className="w-6 h-6 text-ink" /> : <Bot className="w-6 h-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-96 h-[500px] max-h-[72vh] glass-panel rounded-2xl border border-emerald/30 flex flex-col overflow-hidden shadow-card">
          <div className="px-4 py-3 border-b border-glass bg-obsidian-secondary/90 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald/15 border border-emerald/30 flex items-center justify-center text-emerald">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">AI Placement Assistant</p>
                <Badge variant={mode === 'llm' ? 'emerald' : 'gold'} className="text-[10px] px-2 py-0.5 mt-0.5">
                  {mode === 'llm' ? 'Connected LLM' : 'Demo Mode (Rule-Based)'}
                </Badge>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-ink-muted hover:text-ink p-1">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-emerald text-obsidian font-medium rounded-br-sm'
                      : 'bg-card border border-glass text-ink rounded-bl-sm'
                  }`}
                >
                  {m.text.replace(/\*\*/g, '')}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-emerald-mint flex items-center gap-2">
                <MessageSquareText className="w-3.5 h-3.5 animate-pulse" />
                Analyzing your profile...
              </div>
            )}
          </div>

          <div className="px-3 py-2 border-t border-glass flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-glass text-ink-muted hover:text-emerald-mint hover:border-emerald/40 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-glass bg-obsidian-secondary/90 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about salary, skills, roadmap..."
              className="flex-1 bg-card border border-glass rounded-xl px-3 py-2 text-xs text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-emerald/50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-emerald text-obsidian hover:brightness-110 disabled:opacity-40 transition"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

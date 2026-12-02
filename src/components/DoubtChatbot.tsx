import React, { useState } from 'react';
import { Bot, MessageSquare, Send, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { askDoubtSolver, ChatMessage } from '../services/geminiService';
import { isGeminiConfigured } from '../services/lmsRepository';

interface DoubtChatbotProps {
  courseTitle?: string;
  lessonTitle?: string;
}

export const DoubtChatbot: React.FC<DoubtChatbotProps> = ({ courseTitle, lessonTitle }) => {
  const { db, currentUser } = useLms();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-bot',
      role: 'assistant',
      text: isGeminiConfigured()
        ? `Ask me a question about ${lessonTitle || courseTitle || 'your current course'} or programming concepts.`
        : 'AI Doubt Assistant is currently in Demo Mode (no VITE_GEMINI_API_KEY configured). Ask a question to view structured study guidance.',
      timestamp: 'Session start',
      isDemoMode: !isGeminiConfigured(),
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const result = await askDoubtSolver({
        question: trimmed,
        courseContextTitle: courseTitle,
        lessonContextTitle: lessonTitle,
        history: nextHistory,
        academyName: db.settings.academyName,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          text: result.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDemoMode: result.isDemoMode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Unable to reach the Gemini API right now. Please check your API key configuration or try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white border border-[#252821]/10"
          style={{ backgroundColor: db.settings.primaryColor }}
        >
          <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
          <span>Study Doubt Assistant</span>
        </button>
      ) : (
        <div className="w-[350px] sm:w-[390px] bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] overflow-hidden">
          <div
            className="px-4 py-3 text-white flex items-center justify-between"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" strokeWidth={1.75} />
              <div>
                <div className="text-xs font-semibold">Study Doubt Assistant</div>
                <div className="text-[11px] opacity-85">
                  {isGeminiConfigured() ? 'Gemini API Connected' : 'Demo State (API Key Not Set)'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-[4px] hover:bg-white/10"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(courseTitle || lessonTitle || currentUser) && (
            <div className="px-3.5 py-2 bg-[#F7F6F2] border-b border-[#E5E3DC] text-[11px] text-[#77796F] flex items-center justify-between gap-2">
              <span className="truncate">
                Context: {lessonTitle || courseTitle || `${currentUser?.fullName} Session`}
              </span>
              {!isGeminiConfigured() && (
                <span className="shrink-0 px-1.5 py-0.5 rounded-[4px] bg-[#F6EFE8] text-[#B87945] font-medium">
                  Demo
                </span>
              )}
            </div>
          )}

          <div className="h-72 overflow-y-auto p-3.5 space-y-3 bg-[#FFFFFF]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-2.5 rounded-[6px] text-xs whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-[#EBF1EE] text-[#252821] ml-6'
                    : 'bg-[#F7F6F2] text-[#252821] border border-[#E5E3DC] mr-4'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-[#77796F] mb-1">
                  <span className="font-semibold">
                    {m.role === 'user' ? currentUser?.fullName || 'Learner' : 'Doubt Assistant'}
                  </span>
                  <span>{m.timestamp}</span>
                </div>
                <div>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#77796F] italic">Thinking through your question...</div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-2.5 border-t border-[#E5E3DC] bg-[#F7F6F2] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a lesson, code, or concept..."
              className="flex-1 px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] text-[#252821] focus:outline-none focus:border-[#315C4B]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3 py-1.5 rounded-[6px] text-xs font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

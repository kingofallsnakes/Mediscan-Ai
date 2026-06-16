import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, RefreshCw, AlertCircle, Copy, Download } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import type { ChatMessage } from '../types';
import { v4 as uuidv4 } from 'uuid';

const suggestions = [
  'What are common signs of tuberculosis in chest X-rays?',
  'Explain the difference between benign and malignant skin lesions',
  'What follow-up tests should be recommended for pneumonia findings?',
  'How does Grad-CAM help in medical image interpretation?',
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '<h3 class="text-lg font-bold text-primary-400 mb-3">👋 Hello! I\'m MediScan AI</h3><p class="mb-3 text-[var(--text-secondary)]">Your medical imaging analysis assistant. I can help you:</p><ul class="list-disc ml-5 space-y-2 mb-4 text-[var(--text-secondary)]"><li><span class="text-accent-400 font-semibold">Understand analysis results</span> — Ask about specific findings</li><li><span class="text-accent-400 font-semibold">Medical knowledge</span> — Learn about conditions, symptoms, and treatments</li><li><span class="text-accent-400 font-semibold">Report interpretation</span> — Get patient-friendly explanations</li></ul><div class="bg-warning-500/10 border border-warning-500/20 text-warning-400 p-3 rounded-xl my-3 text-sm">⚠️ <b>Remember:</b> I do not replace professional medical diagnosis. Always consult a qualified healthcare professional.</div><p class="mt-3 font-medium text-[var(--text-primary)]">How can I assist you today?</p>',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => scrollToBottom(), [messages]);

  const sendMessage = async (content?: string) => {
    const text = content || input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const apiMessages = messages
        .filter((m) => m.id !== 'welcome')
        .concat(userMsg)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.post('/ai/chat', {
        messages: apiMessages.length > 0 ? apiMessages : [{ role: 'user', content: text }],
      });

      if (res.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: uuidv4(),
            role: 'assistant',
            content: res.data.data.message,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to get response');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary-400" />
            <span className="gradient-text">AI Clinical Assistant</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Medical knowledge Q&A powered by AI</p>
        </div>
        <div className="flex items-center gap-2">

          <button
            onClick={() => setMessages([messages[0]])}
            className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] transition-colors"
            title="Clear chat"
            id="clear-chat"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary-500/20 text-[var(--text-primary)] rounded-br-md'
                  : 'glass-card rounded-bl-md'
              }`}
            >
              {msg.role === 'assistant' ? (
                <>
                  <div 
                    className="ai-html-content"
                    dangerouslySetInnerHTML={{ __html: msg.content.replace(/```html\n?|\n?```/g, '').replace(/\*/g, '') }} 
                  />
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border-color)]">
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content.replace(/<[^>]*>?/gm, '').replace(/\*/g, ''));
                          toast.success('Copied to clipboard');
                        }}
                        className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] hover:text-primary-400 transition-colors"
                        title="Copy text"
                      >
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      <button 
                        onClick={() => {
                          const blob = new Blob([msg.content.replace(/<[^>]*>?/gm, '').replace(/\*/g, '')], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `mediscan-response-${msg.id.substring(0, 8)}.txt`;
                          a.click();
                          URL.revokeObjectURL(url);
                          toast.success('Downloaded response');
                        }}
                        className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] hover:text-primary-400 transition-colors"
                        title="Download text"
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="whitespace-pre-wrap text-[var(--text-secondary)]">{msg.content}</div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-2">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                </>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="glass-card rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Thinking...
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 py-3">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              className="text-xs px-3 py-2 rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-primary-500/30 hover:text-primary-400 transition-colors"
            >
              <Sparkles className="w-3 h-3 inline mr-1" />
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3 pt-3 border-t border-[var(--border-color)]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Ask about medical imaging, conditions, or analysis results..."
          className="input-field flex-1"
          disabled={isLoading}
          id="chat-input"
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || isLoading}
          className="btn-primary px-4 disabled:opacity-50"
          id="send-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Disclaimer */}
      <div className="flex items-center gap-2 mt-2 text-center">
        <AlertCircle className="w-3 h-3 text-warning-400 flex-shrink-0" />
        <p className="text-[10px] text-[var(--text-muted)]">
          AI responses are for educational purposes only. Not a substitute for professional medical advice.
        </p>
      </div>
    </div>
  );
}

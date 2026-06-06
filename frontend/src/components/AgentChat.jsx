import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, Sparkles, AlertCircle } from 'lucide-react';

export default function AgentChat({ onAgentAction }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I am your local AI Financial Assistant, powered by Mistral. Ask me to record transactions, configure category budgets, or analyze your current spending habits!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e, customText = '') => {
    if (e) e.preventDefault();
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    // Add user message
    const userMessage = { role: 'user', content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: textToSend })
      });

      if (!response.ok) throw new Error('Failed to reach assistant');
      const data = await response.json();

      // Add assistant response
      setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);

      // Trigger data refresh if an action was executed
      if (data.actionExecuted) {
        onAgentAction();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: "Sorry, I'm having trouble connecting to the local Ollama instance. Please ensure Ollama is serving on port 11434 with Mistral loaded!" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (text) => {
    setIsOpen(true);
    handleSend(null, text);
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            width: '60px',
            height: '60px',
            borderRadius: '30px',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #7c3aed 100%)',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            boxShadow: '0 8px 24px var(--color-primary-glow), 0 0 0 2px rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          <MessageSquare size={26} />
        </button>
      )}

      {/* Floating Chat Card */}
      {isOpen && (
        <div className="glass-card" style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '380px',
          height: '520px',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          padding: 0,
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.1)'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #7c3aed 100%)',
            padding: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bot size={22} style={{ color: '#fff' }} />
              <div>
                <h4 style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem', lineHeight: '1.2' }}>Finance Assistant</h4>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  <Sparkles size={10} /> Local Mistral AI
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.8 }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '1rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            background: 'rgba(10, 11, 19, 0.95)'
          }}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.06)',
                  color: '#fff',
                  maxWidth: '85%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--border-radius-md)',
                  borderBottomRightRadius: msg.role === 'user' ? '2px' : 'var(--border-radius-md)',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '2px' : 'var(--border-radius-md)',
                  fontSize: '0.875rem',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-wrap',
                  border: msg.role === 'assistant' ? '1px solid rgba(255,255,255,0.04)' : 'none'
                }}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div style={{
                alignSelf: 'flex-start',
                background: 'rgba(255, 255, 255, 0.04)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius-md)',
                display: 'flex',
                gap: '0.3rem',
                alignItems: 'center'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '3px', background: '#9ca3af', animation: 'bounce 1.4s infinite ease-in-out both' }} />
                <span style={{ width: '6px', height: '6px', borderRadius: '3px', background: '#9ca3af', animation: 'bounce 1.4s infinite ease-in-out both 0.2s' }} />
                <span style={{ width: '6px', height: '6px', borderRadius: '3px', background: '#9ca3af', animation: 'bounce 1.4s infinite ease-in-out both 0.4s' }} />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions Footer */}
          <div style={{
            display: 'flex',
            gap: '0.4rem',
            padding: '0.5rem',
            overflowX: 'auto',
            background: 'rgba(10, 11, 19, 0.95)',
            borderTop: '1px solid rgba(255,255,255,0.03)'
          }}>
            <button
              onClick={() => handleQuickAction("Add $10 for lunch at Subway")}
              style={{
                flexShrink: 0,
                fontSize: '0.75rem',
                padding: '0.35rem 0.65rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-card)',
                borderRadius: '20px',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              + Add Lunch
            </button>
            <button
              onClick={() => handleQuickAction("Give me a brief summary of my spending trends and budget tips")}
              style={{
                flexShrink: 0,
                fontSize: '0.75rem',
                padding: '0.35rem 0.65rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-card)',
                borderRadius: '20px',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              📊 Analyze Spend
            </button>
            <button
              onClick={() => handleQuickAction("Set Shopping budget to $200")}
              style={{
                flexShrink: 0,
                fontSize: '0.75rem',
                padding: '0.35rem 0.65rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-card)',
                borderRadius: '20px',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              ⚙️ Set Budget
            </button>
          </div>

          {/* Input Panel */}
          <form onSubmit={handleSend} className="chat-input-area">
            <input
              type="text"
              className="form-input"
              placeholder="Type a query or action..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ padding: '0.5rem', borderRadius: 'var(--border-radius-md)', width: '38px', height: '38px', justifyContent: 'center' }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Animation Bounce Styles */}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </>
  );
}

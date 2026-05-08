import { useState, useRef, useEffect } from 'react';

export default function Chatbot({ messages, isTyping, isOpen, setIsOpen, sendMessage, clearChat }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage(input);
    setInput('');
  };

  const formatTime = (ts) => {
    return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        id="chatbot-fab"
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
          isOpen
            ? 'bg-rose text-white rotate-90 scale-90'
            : 'bg-accent text-white hover:bg-accent-hover animate-pulse-glow hover:scale-110'
        }`}
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[340px] sm:w-[380px] max-h-[500px] rounded-2xl overflow-hidden shadow-2xl shadow-black/30 border border-dark-border dark:border-dark-border light:border-light-border bg-dark-surface dark:bg-dark-surface light:bg-light-surface animate-slide-up flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-accent to-violet flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <div>
                <h3 className="text-sm font-bold text-white">Dashboard AI</h3>
                <p className="text-[10px] text-white/70">Powered by Mistral</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title="Clear chat"
                id="chat-clear-btn"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                title="Close"
                id="chat-close-btn"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[250px] max-h-[350px]">
            {messages.length === 0 && (
              <div className="text-center py-8 text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary">
                <span className="text-3xl block mb-2">🛰️</span>
                <p className="text-sm font-medium">Ask me about the dashboard!</p>
                <p className="text-[11px] mt-1">ISS location, speed, news articles...</p>
                <div className="mt-3 space-y-1.5">
                  {['Where is the ISS?', 'How fast is the ISS?', 'Summarize the news'].map(q => (
                    <button
                      key={q}
                      onClick={() => { setInput(q); }}
                      className="block w-full text-left px-3 py-1.5 text-[11px] rounded-lg bg-dark-card/50 dark:bg-dark-card/50 light:bg-light-bg hover:bg-accent/10 hover:text-accent transition-colors"
                    >
                      💬 {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent text-white rounded-br-md'
                      : msg.isError
                      ? 'bg-rose/10 text-rose border border-rose/20 rounded-bl-md'
                      : 'bg-dark-card dark:bg-dark-card light:bg-light-bg text-dark-text dark:text-dark-text light:text-light-text border border-dark-border/30 dark:border-dark-border/30 light:border-light-border rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className={`text-[9px] mt-1 ${msg.role === 'user' ? 'text-white/50' : 'text-dark-text-secondary/50'}`}>
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-dark-card dark:bg-dark-card light:bg-light-bg border border-dark-border/30 dark:border-dark-border/30 light:border-light-border flex gap-1.5">
                  <span className="typing-dot w-2 h-2 rounded-full bg-accent" />
                  <span className="typing-dot w-2 h-2 rounded-full bg-accent" />
                  <span className="typing-dot w-2 h-2 rounded-full bg-accent" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-dark-border dark:border-dark-border light:border-light-border shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ISS or news..."
                disabled={isTyping}
                id="chat-input"
                className="flex-1 px-3 py-2 text-xs rounded-xl bg-dark-card dark:bg-dark-card light:bg-light-bg border border-dark-border dark:border-dark-border light:border-light-border text-dark-text dark:text-dark-text light:text-light-text placeholder-dark-text-secondary focus:outline-none focus:border-accent disabled:opacity-50 transition-colors"
              />
              <button
                type="submit"
                disabled={isTyping || !input.trim()}
                id="chat-send-btn"
                className="px-3 py-2 rounded-xl bg-accent text-white hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:hover:bg-accent"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

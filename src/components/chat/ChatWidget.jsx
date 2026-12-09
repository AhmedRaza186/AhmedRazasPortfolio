import React, { useState, useEffect, useRef } from 'react';
import { AruFace } from '../aru/AruFace';
import { ChatWindow } from './ChatWindow';
import { Magnetic } from '../ui/Magnetic';

const STORAGE_KEY = 'portfolio-chat';
const MAX_STORED_MESSAGES = 50;
const WELCOME_MESSAGE = {
  id: 'welcome-1',
  role: 'assistant',
  content: "Hi, I'm Aru, Ahmed's AI assistant. Ask me anything about his skills, projects, experience, or background."
};

// Restore the conversation for this tab so a refresh doesn't wipe it
const loadStoredChat = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.messages) || parsed.messages.length === 0) return null;
    return { sessionId: typeof parsed.sessionId === 'string' ? parsed.sessionId : null, messages: parsed.messages };
  } catch {
    return null;
  }
};

const PREVIEW_MESSAGES = [
  "Hi, I'm Aru, Ahmed's assistant 👋",
  "Ask me about his projects",
  "Or his skills & experience!"
];

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [storedChat] = useState(loadStoredChat);
  const [sessionId, setSessionId] = useState(storedChat?.sessionId ?? null);
  const [messages, setMessages] = useState(storedChat?.messages ?? [WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  // What Aru's face shows: listening while you type, thinking while waiting, speaking as a reply lands
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const speakTimer = useRef(0);
  useEffect(() => () => clearTimeout(speakTimer.current), []);
  const mood = isLoading ? 'thinking' : speaking ? 'speaking' : typing ? 'listening' : isOpen ? 'happy' : 'idle';

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        sessionId,
        messages: messages.slice(-MAX_STORED_MESSAGES)
      }));
    } catch {
      // Storage full or disabled (private mode) — chat still works, just not persisted
    }
  }, [sessionId, messages]);

  // Show preview bubbles after Hero image is revealed (or fallback on other pages)
  useEffect(() => {
    let eventTimer;
    
    const showBubbles = () => {
      if (!isOpen) setShowPreview(true);
    };

    const handleHeroRevealed = () => {
      clearTimeout(fallbackTimer);
      // Wait a tiny bit after the image is revealed so it feels natural
      eventTimer = setTimeout(showBubbles, 600);
    };

    window.addEventListener('hero-image-revealed', handleHeroRevealed);

    // Fallback timer: if we're on a page without the Hero section, show after 3.5s
    let fallbackTimer = setTimeout(showBubbles, 3500);

    return () => {
      window.removeEventListener('hero-image-revealed', handleHeroRevealed);
      clearTimeout(fallbackTimer);
      clearTimeout(eventTimer);
    };
  }, [isOpen]);

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen) setShowPreview(false);
  };

  const handleSendMessage = async (content) => {
    if (!content.trim() || isLoading) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim()
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setShowPreview(false); // Hide preview just in case

    try {
      const payload = { message: content.trim() };
      if (sessionId) {
        payload.sessionId = sessionId;
      }

      const postChat = (body) => fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      let response = await postChat(payload);

      // Stored session no longer exists on the server: drop it and start a new one
      if (payload.sessionId && (response.status === 404 || response.status === 400)) {
        setSessionId(null);
        delete payload.sessionId;
        response = await postChat(payload);
      }

      if (!response.ok) {
        const err = new Error(`Server returned ${response.status}`);
        err.status = response.status;
        throw err;
      }

      const data = await response.json();

      if (!data || !data.success) {
        throw new Error('Malformed or unsuccessful response from server');
      }

      // Store sessionId if this is the first real interaction
      if (data.sessionId && data.sessionId !== payload.sessionId) {
        setSessionId(data.sessionId);
      }

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
      clearTimeout(speakTimer.current);
      setSpeaking(true);
      speakTimer.current = setTimeout(() => setSpeaking(false), Math.min(6000, 1200 + data.message.length * 25));
    } catch (error) {
      console.error('Chat error:', error);
      
      // Graceful error handling in the UI
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: error?.status === 429
          ? "You're sending messages a bit too fast. Please wait a few minutes and try again."
          : "I'm having trouble connecting to the server right now. Please try again later."
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="fixed bottom-28 right-4 md:bottom-8 md:right-8 z-[999] flex flex-col items-end pointer-events-none">
      
      {/* Preview Bubbles */}
      <div className="pointer-events-auto absolute bottom-20 right-0 hidden md:flex flex-col items-end gap-2 mb-2">
        {showPreview && !isOpen && PREVIEW_MESSAGES.map((msg, index) => (
          <div 
            key={index}
            className="origin-bottom-right"
            style={{ 
              animation: `bubble-float-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 200}ms forwards`,
              opacity: 0
            }}
          >
            <div style={{ animation: `continuous-float 3s ease-in-out ${(index * 200) + 500}ms infinite` }}>
              <div 
                onClick={toggleChat}
                className="bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-4 py-3 rounded-2xl rounded-br-sm shadow-xl cursor-pointer hover:scale-105 transition-transform flex items-center gap-3 whitespace-nowrap"
              >
                <span className="text-[0.9375rem]">{msg}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chat Window */}
      <div className={`pointer-events-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom-right mb-4 ${
        isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4 pointer-events-none absolute bottom-full'
      }`}>
        <ChatWindow 
          messages={messages} 
          isLoading={isLoading} 
          onSendMessage={handleSendMessage}
          onClose={() => setIsOpen(false)}
          open={isOpen}
          mood={mood}
          onTyping={setTyping}
        />
      </div>

      {/* Launcher Button */}
      <Magnetic>
        <button
          onClick={toggleChat}
          aria-label={isOpen ? "Close chat with Aru" : "Chat with Aru, Ahmed's AI assistant"}
          data-cursor={isOpen ? 'CLOSE' : 'ASK ARU'}
          className="pointer-events-auto relative w-16 h-16 flex items-center justify-center drop-shadow-[0_10px_14px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 transition-transform duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-text-primary)] focus-visible:ring-offset-[var(--color-canvas)] rounded-full cursor-pointer"
        >
          <AruFace mood={mood} size={64} />
          {isOpen && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] grid place-items-center" aria-hidden="true">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </span>
          )}
        </button>
      </Magnetic>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow } from './ChatWindow';
import { Magnetic } from '../ui/Magnetic';
import { usePersona } from '../../context/PersonaContext';
import { useSound } from '../../context/SoundContext';

const STORAGE_KEY = 'portfolio-chat';
const MAX_STORED_MESSAGES = 50;
const WELCOME_MESSAGE = {
  id: 'welcome-1',
  role: 'assistant',
  content: "Hi, I'm Ahmed's AI assistant. Ask me anything about his skills, projects, experience, or background."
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

const PREVIEW_SEEN_KEY = 'chat-preview-seen';
const PREVIEW_MS = 6000;

const PREVIEW_MESSAGES = [
  "Hi, I'm Ahmed's AI assistant 👋",
  "Ask me about his projects",
  "Or his skills & experience!"
];

export const ChatWidget = () => {
  const { persona, region } = usePersona();
  const [isOpen, setIsOpen] = useState(false);
  const { playPop, playOpen, playClose } = useSound();
  const [showPreview, setShowPreview] = useState(false);
  const [storedChat] = useState(loadStoredChat);
  const [sessionId, setSessionId] = useState(storedChat?.sessionId ?? null);
  const [messages, setMessages] = useState(storedChat?.messages ?? [WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        sessionId,
        // `fresh` only drives the typing reveal; a restored chat shows instantly
        messages: messages.slice(-MAX_STORED_MESSAGES).map((m) => (m.fresh ? { ...m, fresh: false } : m))
      }));
    } catch {
      // Storage full or disabled (private mode) — chat still works, just not persisted
    }
  }, [sessionId, messages]);

  // Show preview bubbles after Hero image is revealed (or fallback on other pages)
  useEffect(() => {
    let eventTimer;
    
    let hideTimer;
    const showBubbles = () => {
      // Once per visit, and only for a few seconds: they cover page content
      if (isOpen || sessionStorage.getItem(PREVIEW_SEEN_KEY)) return;
      try { sessionStorage.setItem(PREVIEW_SEEN_KEY, '1'); } catch { /* storage off */ }
      setShowPreview(true);
      hideTimer = setTimeout(() => setShowPreview(false), PREVIEW_MS);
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
      clearTimeout(hideTimer);
    };
  }, [isOpen]);

  // The reveal finished (or was skipped): stop treating the message as new
  const markTyped = (id) => setMessages((prev) => prev.map((m) => (m.id === id && m.fresh ? { ...m, fresh: false } : m)));

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setSessionId(null);
  };

  const toggleChat = () => {
    if (isOpen) playClose(); else playOpen();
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
      // Who the visitor said they are and their pricing region, so answers fit them
      const payload = { message: content.trim(), persona, region };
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
        content: data.message,
        fresh: true
      };
      
      playPop();
      setMessages((prev) => [...prev, assistantMessage]);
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

  // Jarvis (and others) can open the chat
  useEffect(() => {
    const openChat = () => {
      setIsOpen(true);
      setShowPreview(false);
    };
    window.addEventListener('open-chat', openChat);
    return () => window.removeEventListener('open-chat', openChat);
  }, []);

  // Phones: the open chat is a sheet that fills the part of the screen you can see,
  // so the header stays on screen when the browser bar or the keyboard takes space.
  const root = useRef(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    const el = root.current;
    const vv = window.visualViewport;
    const fit = () => {
      el.style.setProperty('--vv-top', `${vv ? vv.offsetTop : 0}px`);
      el.style.setProperty('--vv-h', `${vv ? vv.height : window.innerHeight}px`);
    };
    fit();
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    document.documentElement.dataset.chat = 'open';
    return () => {
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      delete document.documentElement.dataset.chat;
    };
  }, [isOpen]);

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
    <div ref={root} data-hud="chat" data-open={isOpen} className="fixed bottom-28 right-4 max-md:data-[open=true]:inset-x-3 max-md:data-[open=true]:bottom-auto max-md:data-[open=true]:top-[calc(var(--vv-top,0px)+0.75rem)] max-md:data-[open=true]:h-[calc(var(--vv-h,100dvh)-1.5rem)] max-md:data-[open=true]:z-[9001] [html[data-dock=hidden]_&:not([data-open=true])]:translate-x-[calc(100%+2rem)] [html[data-dock=hidden]_&:not([data-open=true])]:opacity-0 transition-[transform,opacity] duration-300 md:bottom-8 md:right-8 z-[999] flex flex-col items-end pointer-events-none">
      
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
        isOpen ? 'opacity-100 scale-100 translate-y-0 max-md:w-full max-md:h-full max-md:mb-0' : 'opacity-0 scale-95 translate-y-4 pointer-events-none absolute bottom-full'
      }`}>
        <ChatWindow 
          messages={messages} 
          isLoading={isLoading} 
          onSendMessage={handleSendMessage}
          onClose={() => setIsOpen(false)}
          onReset={resetChat}
          onTyped={markTyped}
          persona={persona}
          open={isOpen}
        />
      </div>

      {/* Launcher Button (on phones the sheet has its own close button) */}
      <div className={isOpen ? 'max-md:hidden' : ''}>
      <Magnetic>
        <button
          onClick={toggleChat}
          aria-label={isOpen ? "Close chat" : "Open AI assistant"}
          className="pointer-events-auto w-12 h-12 md:w-14 md:h-14 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center shadow-lg hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-text-primary)] focus:ring-offset-[var(--color-canvas)] cursor-pointer"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          )}
        </button>
      </Magnetic>
      </div>
    </div>
  );
};

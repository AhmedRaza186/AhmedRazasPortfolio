import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow } from './ChatWindow';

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

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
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

  // Roaming Aru opens the chat; tell him whether it is open and what face to pull
  useEffect(() => {
    const onChat = (e) => setIsOpen((prev) => (typeof e.detail?.open === 'boolean' ? e.detail.open : !prev));
    window.addEventListener('aru:chat', onChat);
    return () => window.removeEventListener('aru:chat', onChat);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('aru:chat-state', { detail: { open: isOpen, mood } }));
  }, [isOpen, mood]);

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
    <div className="fixed bottom-[208px] right-3 md:bottom-[136px] md:right-6 z-[990] flex flex-col items-end pointer-events-none">
      <div className={`pointer-events-auto transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom-right ${
        isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4 pointer-events-none invisible'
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
    </div>
  );
};

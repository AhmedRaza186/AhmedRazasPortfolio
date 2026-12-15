import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { regionForCountry, regionFromTimeZone } from '../data/pricing';

export const PERSONAS = [
  { id: 'client', title: 'Client', line: 'I want something built for my business.' },
  { id: 'recruiter', title: 'Recruiter', line: "I'm hiring for a role." },
  { id: 'developer', title: 'Developer', line: 'Show me the code and the stack.' },
  { id: 'explorer', title: 'Just exploring', line: 'Give me the full tour.' },
];

const KEY = 'portfolio-persona';
const ids = PERSONAS.map((p) => p.id);

// ?for=client in a shared link picks the persona and skips the selection screen.
const fromUrl = () => {
  try {
    const v = new URLSearchParams(window.location.search).get('for');
    return ids.includes(v) ? v : null;
  } catch {
    return null;
  }
};

const fromStorage = () => {
  try {
    const v = localStorage.getItem(KEY);
    return ids.includes(v) ? v : null;
  } catch {
    return null;
  }
};

const store = (id) => {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode */
  }
};

// The manage-my-card link is only ever mailed to developers
const fromPath = () => (window.location.pathname.startsWith('/my-cards') ? 'developer' : null);

// The persona this visit opens with, readable before React runs. On the home page only ?for=
// counts: the bare address always asks. Other pages have no ?for=, so they use the last choice.
export const savedPersona = () =>
  fromUrl() || (window.location.pathname === '/' ? null : fromStorage() || fromPath());

// Crawlers can't answer "Who's visiting?", and the admin pages don't need to: both get the site directly.
const skipsGate = () =>
  window.location.pathname.startsWith('/admin') || /bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent);

// Keeps ?for= in the address bar in step, so a reload or a copied link opens the same home.
// On other pages it only corrects one that is already there.
export const syncPersonaUrl = (id, add = false) => {
  const url = new URL(window.location.href);
  const now = url.searchParams.get('for');
  if (now === id || (!add && now === null)) return;
  url.searchParams.set('for', id);
  window.history.replaceState(window.history.state, '', url);
};

const PersonaContext = createContext(null);

export const PersonaProvider = ({ children }) => {
  const [persona, setPersonaState] = useState(savedPersona);
  // Nothing chosen for this address: show the selection screen
  const [gated] = useState(() => !persona && !skipsGate());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [region, setRegion] = useState(null);
  const [country, setCountry] = useState(null);

  const setPersona = useCallback((id) => {
    setPersonaState(id);
    store(id);
    syncPersonaUrl(id);
  }, []);

  // Someone who came in on a ?for= link stays on it after moving to another page and reloading
  useEffect(() => {
    const id = savedPersona();
    if (id) store(id);
  }, []);

  // Visitor region for pricing and reel language (country code only, nothing stored server-side).
  useEffect(() => {
    let done = false;
    const fallback = () => {
      if (!done) setRegion((r) => r || regionFromTimeZone());
    };
    const api = import.meta.env.VITE_API_URL;
    if (!api) {
      fallback();
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    fetch(`${api}/api/geo`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const r = regionForCountry(d?.country);
        if (r) {
          done = true;
          setCountry(d.country);
          setRegion(r);
        } else fallback();
      })
      .catch(fallback)
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);

  return (
    <PersonaContext.Provider
      value={{ persona, setPersona, gated, pickerOpen, setPickerOpen, region, setRegion, country }}
    >
      {children}
    </PersonaContext.Provider>
  );
};

export const usePersona = () => useContext(PersonaContext);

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

// The persona this visit opens with, readable before React runs
export const savedPersona = () => fromUrl() || fromStorage();

const PersonaContext = createContext(null);

export const PersonaProvider = ({ children }) => {
  const [linked] = useState(fromUrl);
  const [persona, setPersonaState] = useState(() => linked || fromStorage());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [region, setRegion] = useState(null);
  const [country, setCountry] = useState(null);

  const setPersona = useCallback((id) => {
    setPersonaState(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* private mode */
    }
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
      value={{ persona, setPersona, linked: !!linked, pickerOpen, setPickerOpen, region, setRegion, country }}
    >
      {children}
    </PersonaContext.Provider>
  );
};

export const usePersona = () => useContext(PersonaContext);

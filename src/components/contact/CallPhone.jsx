import { useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { useSound } from '../../context/SoundContext';
import { siteConfig } from '../../data/site';
import { usePersona } from '../../context/PersonaContext';

const PHOTO = '/assets/personal/ahmedRazaPhoto.jpg';
const EMAIL = 'ahmedrazamun@gmail.com';
const PHONE = '+92 332 0397145';
const LINKEDIN = 'https://www.linkedin.com/in/ahmed-raza-mun/';
const GITHUB = 'https://github.com/AhmedRaza186';
const wa = (text) => `https://wa.me/923320397145?text=${encodeURIComponent(text)}`;
const NAMES = { msg: 'Message', wa: 'WhatsApp', call: 'Call', mail: 'Email', in: 'LinkedIn', gh: 'GitHub', cv: 'Résumé' };
const WHATSAPP = wa("Hi Ahmed, I'd like to discuss a project.");

/*
 * What each kind of visitor sees. Picking a topic writes a first draft of the message,
 * so most people only add their name and email.
 *   top    the two buttons above Accept / Decline
 *   keys   the in-call buttons, most useful first
 */
const FOR = {
  client: {
    hello: "Hi Ahmed, I'd like to discuss a project.",
    top: ['wa', 'msg'],
    keys: ['wa', 'msg', 'call', 'mail', 'in', 'cv'],
    topics: {
      Website: "Hi Ahmed, I need a website for my business. Can we talk about what it would take?",
      'Online store': "Hi Ahmed, I want to sell online and need a store. Can we talk about it?",
      'AI assistant': "Hi Ahmed, I'm interested in an AI assistant for my business. Can we talk about it?",
      Redesign: "Hi Ahmed, I have a website that needs a redesign. Can we talk about it?",
      'Not sure yet': "Hi Ahmed, I have an idea but I'm not sure yet what I need. Can we talk it through?",
    },
  },
  recruiter: {
    hello: "Hi Ahmed, I'm hiring and I'd like to talk to you about a role.",
    top: ['cv', 'in'],
    keys: ['cv', 'in', 'msg', 'mail', 'wa', 'gh'],
    topics: {
      'Full-time role': "Hi Ahmed, I'm hiring for a full-time role and your profile looks like a fit. Are you open to a quick call?",
      Contract: "Hi Ahmed, we have a contract project and I'd like to know if you're available.",
      Interview: "Hi Ahmed, I'd like to set up an interview with you. When suits you?",
    },
  },
  developer: {
    hello: "Hi Ahmed, I saw your work and wanted to say hi.",
    top: ['gh', 'msg'],
    keys: ['gh', 'msg', 'in', 'mail', 'wa', 'cv'],
    topics: {
      Collaborate: "Hi Ahmed, I'm building something and I'd like to collaborate with you on it.",
      'Code question': "Hi Ahmed, I have a question about how you built one of your projects.",
      'Just saying hi': "Hi Ahmed, I came across your portfolio and wanted to say hi.",
    },
  },
  explorer: {
    hello: "Hi Ahmed, I came across your portfolio.",
    top: ['msg', 'cv'],
    keys: ['msg', 'wa', 'mail', 'in', 'gh', 'cv'],
    topics: {
      'A project': "Hi Ahmed, I'd like to discuss a project.",
      'A job': "Hi Ahmed, I'd like to talk to you about a role.",
      'Just saying hi': "Hi Ahmed, I came across your portfolio and wanted to say hi.",
    },
  },
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TZ = 'Asia/Karachi';

const fmtClock = (d) => d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/, '');
const fmtTimer = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const sendMail = (params) => {
  const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !key) return Promise.resolve(false);
  return emailjs.send(service, template, params, { publicKey: key }).then(
    () => true,
    (err) => {
      console.error(err?.text || err);
      return false;
    },
  );
};

/* ---------- Icons ---------- */
const I = {
  phone: <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />,
  msg: <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z" />,
  wa: <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />,
  mail: <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.2V17h16V7.2l-8 5.3-8-5.3zM5.3 7 12 11.4 18.7 7H5.3z" />,
  in: <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z" />,
  gh: <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />,
  cv: <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5zM12 11v5.2l-2.1-2.1-1.1 1.1 4 4 4-4-1.1-1.1-2.1 2.1V11z" />,
  up: <path d="M12 4l7 7-1.4 1.4L13 7.8V20h-2V7.8l-4.6 4.6L5 11z" />,
};
const Icon = ({ name, className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
    {I[name]}
  </svg>
);

/* Round in-call button with a label under it */
const Key = ({ icon, label, href, onClick, download }) => {
  const inner = (
    <>
      <span className="w-[62px] h-[62px] rounded-full bg-white/[0.14] group-hover:bg-white/25 group-active:bg-white group-active:text-black grid place-items-center transition-colors">
        <Icon name={icon} />
      </span>
      <span className="text-[11px] text-white/80">{label}</span>
    </>
  );
  const cls = 'group flex flex-col items-center gap-2 text-white focus:outline-none';
  if (href)
    return (
      <a href={href} download={download} target={download || href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
};

/* ---------- The message sheet ---------- */
const Sheet = ({ open, onClose, kind }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const send = async () => {
    const b = [];
    if (!name.trim()) b.push('name');
    if (!EMAIL_RE.test(email.trim())) b.push('email');
    if (message.trim().length < 10) b.push('message');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    const ok = await sendMail({ from_name: name.trim(), from_email: email.trim(), project_type: topic || 'Not specified', message: message.trim() });
    setStatus(ok ? 'sent' : 'error');
  };

  const done = () => {
    onClose();
    if (status === 'sent') {
      setTimeout(() => {
        setName('');
        setEmail('');
        setTopic('');
        setMessage('');
        setStatus('idle');
      }, 400);
    }
  };

  const row = (k) =>
    `w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60 ${bad.includes(k) ? 'placeholder:text-[#ff3b30]/70' : ''}`;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="New message to Ahmed"
      aria-hidden={!open}
      inert={!open}
      className={`absolute inset-x-0 bottom-0 top-10 z-30 rounded-t-[22px] bg-[#f2f2f7] text-black flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        open ? 'translate-y-0' : 'translate-y-[105%]'
      }`}
    >
      <div className="mx-auto mt-2 w-9 h-1 rounded-full bg-black/20" />
      <div className="flex items-center justify-between px-4 pt-2 pb-3">
        <button type="button" onClick={done} className="text-[15px] text-[#007aff]">
          {status === 'sent' ? 'Done' : 'Cancel'}
        </button>
        <span className="text-[15px] font-semibold">New Message</span>
        <span className="w-12" />
      </div>
      <div className="px-4 py-2.5 border-y border-black/10 bg-white flex items-center gap-2 text-[15px]">
        <span className="text-black/60">To:</span>
        <span className="flex items-center gap-1.5 rounded-full bg-[#e5f0ff] text-[#007aff] pl-0.5 pr-2.5 py-0.5">
          <span className="w-5 h-5 rounded-full overflow-hidden shrink-0"><img src={PHOTO} alt="" className="w-full h-full object-cover object-[50%_47%] scale-[3] origin-[50%_47%]" /></span>
          Ahmed Raza
        </span>
      </div>

      {status === 'sent' ? (
        <div className="flex-1 flex flex-col justify-end gap-2 px-4 pb-6">
          <div className="self-end max-w-[85%] rounded-[18px] rounded-br-[6px] bg-[#007aff] text-white text-[15px] leading-snug px-3.5 py-2 whitespace-pre-wrap break-words">{message.trim()}</div>
          <span className="self-end text-[11px] text-black/60 -mt-1">Delivered</span>
          <div className="self-start max-w-[85%] rounded-[18px] rounded-bl-[6px] bg-[#e5e5ea] text-[15px] leading-snug px-3.5 py-2">
            Thanks{name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ''}! I&apos;ll get back to you at {email.trim()}.
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-3 flex flex-col gap-3" data-lenis-prevent>
          <div className="rounded-xl bg-white divide-y divide-black/10">
            <label className="flex items-center gap-3 px-3.5 py-2.5">
              <span className={`w-14 text-[13px] ${bad.includes('name') ? 'text-[#ff3b30]' : 'text-black/60'}`}>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" className={row('name')} />
            </label>
            <label className="flex items-center gap-3 px-3.5 py-2.5">
              <span className={`w-14 text-[13px] ${bad.includes('email') ? 'text-[#ff3b30]' : 'text-black/60'}`}>Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" className={row('email')} />
            </label>
          </div>
          <div>
            <p className="px-1 pb-1.5 text-[12px] uppercase tracking-wide text-black/60">About</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(kind.topics).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    const on = topic !== t;
                    setTopic(on ? t : '');
                    // fill in the draft unless they've written their own
                    const drafts = Object.values(kind.topics);
                    if (!message.trim() || drafts.includes(message)) setMessage(on ? kind.topics[t] : '');
                  }}
                  aria-pressed={topic === t}
                  className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${topic === t ? 'bg-[#007aff] text-white' : 'bg-white text-black/70 hover:bg-black/5'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className={`relative flex-1 min-h-[120px] rounded-[20px] bg-white border ${bad.includes('message') ? 'border-[#ff3b30]/60' : 'border-black/10'}`}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Pick a topic above, or write your own…"
              aria-label="Message"
              className="w-full h-full resize-none bg-transparent outline-none text-[15px] leading-snug px-3.5 py-2.5 pr-12 placeholder:text-black/60"
            />
            <button
              type="button"
              onClick={send}
              disabled={status === 'sending'}
              aria-label="Send message"
              className="absolute right-2 bottom-2 w-8 h-8 rounded-full bg-[#007aff] text-white grid place-items-center disabled:opacity-50 active:scale-90 transition-transform"
            >
              {status === 'sending' ? <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" /> : <Icon name="up" className="w-5 h-5" />}
            </button>
          </div>
          {status === 'error' && (
            <p className="text-[12.5px] text-[#ff3b30]">
              Not sent. Try again, or{' '}
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="underline">
                WhatsApp me
              </a>
              .
            </p>
          )}
        </div>
      )}
    </div>
  );
};

/* ---------- The phone ---------- */
export const CallPhone = () => {
  const { soundEnabled, toggleSound, playRing } = useSound();
  const { persona } = usePersona() || {};
  const kind = FOR[persona] || FOR.explorer;
  const KEYS = {
    msg: { icon: 'msg', label: 'message', onClick: () => setSheet(true) },
    wa: { icon: 'wa', label: 'whatsapp', href: wa(kind.hello) },
    call: { icon: 'phone', label: 'call', href: `tel:${PHONE.replace(/\s/g, '')}` },
    mail: { icon: 'mail', label: 'email', href: `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${encodeURIComponent(kind.hello)}` },
    in: { icon: 'in', label: 'linkedin', href: LINKEDIN },
    gh: { icon: 'gh', label: 'github', href: GITHUB },
    cv: { icon: 'cv', label: 'résumé', href: siteConfig.cvUrl, download: 'Ahmed_Raza_CV.pdf' },
  };
  const key = (k, big) => <Key key={k} {...KEYS[k]} label={big ? NAMES[k] : KEYS[k].label} />;
  const [call, setCall] = useState('ringing'); // ringing | connected | declined | ended
  const [sheet, setSheet] = useState(false);
  const [secs, setSecs] = useState(0);
  const [lastCall, setLastCall] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const ringRef = useRef(playRing);
  const timers = useRef([]);

  useEffect(() => {
    ringRef.current = playRing;
  }, [playRing]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    const list = timers.current;
    return () => {
      clearInterval(t);
      list.forEach(clearTimeout);
    };
  }, []);

  // The call timer
  useEffect(() => {
    if (call !== 'connected') return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [call]);

  // The ringtone, while it rings and sound is on
  useEffect(() => {
    if (call !== 'ringing' || sheet || !soundEnabled) return;
    const first = setTimeout(() => ringRef.current(), 400);
    const t = setInterval(() => ringRef.current(), 3400);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [call, sheet, soundEnabled]);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e) => e.key === 'Escape' && setSheet(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  const accept = () => {
    setSecs(0);
    setCall('connected');
  };
  const end = () => {
    setLastCall(secs);
    setCall('ended');
    setSheet(false);
    timers.current.push(setTimeout(() => setCall('ringing'), 2200));
  };

  const status =
    call === 'ringing' ? (
      <span className="inline-flex items-center gap-1.5">
        incoming call
        <span className="inline-flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-1 h-1 rounded-full bg-white/70 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </span>
      </span>
    ) : call === 'connected' ? (
      <span className="tabular-nums">{fmtTimer(secs)}</span>
    ) : call === 'declined' ? (
      'call declined'
    ) : (
      <span className="tabular-nums">call ended · {fmtTimer(lastCall)}</span>
    );

  return (
    <div className="relative w-full max-w-[350px] aspect-[9/18.6] rounded-[3rem] p-[10px] bg-gradient-to-b from-[#2c2c30] to-[#121214] shadow-[0_50px_100px_-35px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
      <span aria-hidden="true" className="absolute -left-[3px] top-28 w-[3px] h-14 rounded-l bg-[#2c2c30]" />
      <span aria-hidden="true" className="absolute -right-[3px] top-36 w-[3px] h-20 rounded-r bg-[#2c2c30]" />
      <div className="relative w-full h-full rounded-[2.4rem] overflow-clip bg-black text-white isolate">
        {/* Wallpaper: the photo, blurred into its own bokeh */}
        <img src={PHOTO} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover object-[45%_30%] scale-[1.35] blur-[28px] brightness-[0.55] saturate-[1.2]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/25 to-black/70" />

        {/* Status bar */}
        <div className="relative z-10 flex items-center justify-between px-7 pt-3.5 text-[13px] font-semibold">
          <span className="tabular-nums">{fmtClock(now)}</span>
          <span className="absolute left-1/2 top-2.5 -translate-x-1/2 w-[92px] h-[26px] rounded-full bg-black" />
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-sm bg-white" style={{ height: h }} />
              ))}
            </span>
            <span className="w-6 h-3 rounded-[3px] border border-white/60 p-[1.5px]">
              <span className="block h-full w-3/4 rounded-[1.5px] bg-white" />
            </span>
          </span>
        </div>

        {/* Caller */}
        <div className="relative z-10 flex flex-col items-center text-center pt-[13%]">
          <p className="text-[14px] text-white/70">{status}</p>
          <div className="relative mt-6">
            {call === 'ringing' && (
              <>
                <span aria-hidden="true" className="call-ring absolute inset-0 rounded-full border border-white/40" />
                <span aria-hidden="true" className="call-ring call-ring-2 absolute inset-0 rounded-full border border-white/40" />
              </>
            )}
            <span className="relative block w-[108px] h-[108px] rounded-full overflow-hidden ring-2 ring-white/20">
              <img src={PHOTO} alt="Ahmed Raza" className="w-full h-full object-cover object-[50%_47%] scale-[3] origin-[50%_47%]" />
            </span>
          </div>
          <h2 className="mt-5 font-display text-[30px] leading-none tracking-tight">Ahmed Raza</h2>
          <p className="mt-2 text-[14px] text-white/65">Full-stack developer · Karachi</p>
          {call === 'connected' && (
            <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="mt-2 text-[13px] text-white/80 underline underline-offset-4 decoration-white/30 hover:decoration-white">
              {PHONE}
            </a>
          )}
        </div>

        {/* Controls */}
        <div className="absolute z-10 inset-x-0 bottom-0 px-7 pb-10">
          {call === 'ringing' && (
            <>
              <div className="flex justify-around mb-9">
                {kind.top.map((k) => key(k, true))}
              </div>
              <div className="flex justify-between px-2">
                <button type="button" onClick={() => setCall('declined')} className="flex flex-col items-center gap-2">
                  <span className="w-[68px] h-[68px] rounded-full bg-[#ff3b30] grid place-items-center hover:brightness-110 active:scale-95 transition">
                    <Icon name="phone" className="w-8 h-8 rotate-[135deg]" />
                  </span>
                  <span className="text-[12px] text-white/85">Decline</span>
                </button>
                <button type="button" onClick={accept} className="flex flex-col items-center gap-2">
                  <span className="call-wiggle w-[68px] h-[68px] rounded-full bg-[#34c759] grid place-items-center hover:brightness-110 active:scale-95 transition">
                    <Icon name="phone" className="w-8 h-8" />
                  </span>
                  <span className="text-[12px] text-white/85">Accept</span>
                </button>
              </div>
            </>
          )}

          {call === 'connected' && (
            <>
              <div className="grid grid-cols-3 gap-y-6 mb-9">
                {kind.keys.map((k) => key(k))}
              </div>
              <div className="flex justify-center">
                <button type="button" onClick={end} aria-label="End call" className="w-[68px] h-[68px] rounded-full bg-[#ff3b30] grid place-items-center hover:brightness-110 active:scale-95 transition">
                  <Icon name="phone" className="w-8 h-8 rotate-[135deg]" />
                </button>
              </div>
            </>
          )}

          {call === 'declined' && (
            <div className="flex flex-col items-center gap-6 pb-2">
              <p className="text-[15px] text-white/80 text-center max-w-[220px]">No worries. Leave a message and I&apos;ll get back to you.</p>
              <div className="flex gap-10">
                <Key icon="msg" label="Message" onClick={() => setSheet(true)} />
                <Key icon="phone" label="Call back" onClick={() => setCall('ringing')} />
              </div>
            </div>
          )}

          {call === 'ended' && <p className="text-center text-[14px] text-white/60 pb-8">Thanks for the call.</p>}
        </div>

        {/* Ringtone switch, on the lock screen like a silent toggle */}
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          className="absolute z-20 right-5 top-12 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-1 text-[10.5px] text-white/85 transition-colors"
        >
          <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle ${soundEnabled ? 'bg-[#34c759]' : 'bg-[#ff9f0a]'}`} />
          {soundEnabled ? 'Ringer on' : 'Silent'}
        </button>

        <Sheet key={persona || 'explorer'} open={sheet} onClose={() => setSheet(false)} kind={kind} />
        {sheet && <button type="button" aria-label="Close message" onClick={() => setSheet(false)} className="absolute inset-0 z-20 bg-black/30" />}
        <span aria-hidden="true" className="absolute z-40 bottom-2 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full bg-white/70 mix-blend-difference" />
      </div>
    </div>
  );
};

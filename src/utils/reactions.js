// One-tap visitor reactions (page thumbs, project reactions, exit note).
// Sent to the backend's /api/reactions; nothing identifying goes with them.

const API = import.meta.env.VITE_API_URL || '';

export const sendReaction = (body) =>
  fetch(`${API}/api/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  })
    .then((r) => r.ok)
    .catch(() => false);

// Remember what this browser already answered so we never ask twice.
export const answered = (key) => {
  try {
    return localStorage.getItem(`rx:${key}`);
  } catch {
    return null;
  }
};

export const remember = (key, value) => {
  try {
    localStorage.setItem(`rx:${key}`, value);
  } catch {
    // private mode: we may ask again, which is harmless
  }
};

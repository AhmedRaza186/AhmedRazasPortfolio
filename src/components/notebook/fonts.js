const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Kalam:wght@300;400;700&display=swap';

let ready = null;

// Loads the handwriting fonts once. Resolves when they can be measured (or after a timeout).
export const loadFonts = () => {
  if (typeof document === 'undefined') return Promise.resolve();
  if (ready) return ready;
  const sheet = new Promise((resolve) => {
    let link = document.getElementById('nb-fonts');
    if (link?.sheet) return resolve();
    if (!link) {
      link = document.createElement('link');
      link.id = 'nb-fonts';
      link.rel = 'stylesheet';
      link.href = FONT_HREF;
      document.head.appendChild(link);
    }
    link.addEventListener('load', resolve, { once: true });
    link.addEventListener('error', resolve, { once: true });
  });
  const faces = sheet.then(() =>
    Promise.all([
      document.fonts.load('700 40px Caveat'),
      document.fonts.load('500 20px Caveat'),
      document.fonts.load('400 18px Kalam'),
      document.fonts.load('300 14px Kalam'),
    ]),
  );
  ready = Promise.race([faces, new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
  return ready;
};

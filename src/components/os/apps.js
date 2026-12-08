import { projects } from '../../data/projects';
import { reels } from '../../data/reels';
import { demoFor } from '../../data/demos';

// What each project can show in its window. The first tab is the one it opens on.
export const apps = projects.map((p) => {
  const videos = reels.filter((r) => r.project === p.slug);
  const demo = demoFor(p.slug);
  // the window's Video tab: the walkthrough first, then the reels
  const clips = [
    ...(demo ? [{ ...demo, title: p.title, label: 'Walkthrough' }] : []),
    ...videos.map((r, i) => ({ src: `/assets/reels/${r.slug}.ur.mp4`, poster: `/assets/reels/${r.slug}.jpg`, title: r.title, label: demo ? `Reel ${i + 1}` : `Part ${i + 1}` })),
  ];
  const shots = p.uiScreenshots || [];
  const tabs = [];
  if (p.liveUrl && p.embed !== false) tabs.push('Live');
  if (clips.length) tabs.push('Video');
  if (shots.length) tabs.push('Screens');
  tabs.push('About');
  // a logo makes an icon; a wide screenshot doesn't
  const icon = /log(o|\.)|\.svg$/i.test(p.thumbnail || '') ? p.thumbnail : null;
  return { ...p, id: p.slug, videos, clips, shots, tabs, icon };
});
export const liveCount = apps.filter((a) => a.tabs[0] === 'Live').length;

export const FOLDERS = [
  { id: 'folder-full-stack', title: 'Full Stack', has: (p) => p.category.includes('Full Stack') },
  { id: 'folder-ai', title: 'AI & Tools', has: (p) => /AI|Tools/.test(p.category) },
  { id: 'folder-frontend', title: 'Frontend', has: (p) => p.category.includes('Frontend') },
  { id: 'folder-games', title: 'Games', has: (p) => p.category.includes('Games') },
  { id: 'folder-apis', title: 'API Projects', has: (p) => p.category.includes('API Projects') },
].map((f) => ({ ...f, folder: true, apps: apps.filter(f.has) }));

export const find = (id) => apps.find((a) => a.id === id) || FOLDERS.find((f) => f.id === id);

// Reels shown in Client mode. Files live in /public/assets/reels/:
//   <slug>.ur.mp4  original Urdu cut (540x960)
//   <slug>.jpg     poster
//   <slug>.en.mp4  English dub (+ <slug>.en.vtt) — set `en: true` once it exists.

export const reels = [
  { slug: 'owner-soye-ai-reply', title: 'Owner sleeps, AI replies', series: 'AI Assistant', en: false },
  { slug: 'chota-boss-1', project: 'chota-boss-os', title: 'Itna chhota boss?!', series: 'Chota Boss · Part 1', en: false },
  { slug: 'chota-boss-2', project: 'chota-boss-os', title: 'This kid got a website from me', series: 'Chota Boss · Part 2', en: false },
  { slug: 'chota-boss-3', project: 'chota-boss-os', title: 'This kid got software from me', series: 'Chota Boss · Part 3', en: false },
  { slug: 'chota-boss-4', project: 'chota-boss-os', title: 'The WhatsApp agent', series: 'Chota Boss · Part 4', en: false },
  { slug: 'vip-setup', project: 'vip-setup', title: 'Hungry, so I built a website', series: 'VIP Setup', en: false },
  { slug: 'noir-cafe', project: 'noir-cafe', title: 'Came for coffee, built a website', series: 'Noir Café', en: false },
  { slug: 'wedding-card', title: 'Code to wedding card', series: 'Custom wedding website', en: false },
  { slug: 'oral-max-redesign', project: 'oral-max', title: 'I redesigned Oral Max', series: 'Website redesign', en: false },
  { slug: 'qaafla-01', title: 'Pakistan COD dashboard', series: 'Qaafla · EP 01', en: false },
  { slug: 'qaafla-02', title: 'Login & signup with WhatsApp OTP', series: 'Qaafla · EP 02', en: false },
  { slug: 'qaafla-03', title: 'Animated 404: returned to sender', series: 'Qaafla · EP 03', en: false },
  { slug: 'qaafla-04', title: 'Live parcel COD tracking', series: 'Qaafla · EP 04', en: false },
  { slug: 'qaafla-06', title: 'Pricing page, odometer prices', series: 'Qaafla · EP 06', en: false },
];

export const instagramUrl = 'https://www.instagram.com/the_ahmed__raza/';

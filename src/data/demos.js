// Walkthrough videos: /public/assets/demos/<slug>.mp4 + .jpg.
// true = narrated, so it also has captions in <slug>.vtt; false = music only.
const demos = {
  'graymat': true,
  'auto-qa': true,
  'goldenkey-estates': true,
  'picthroughcode': true,
  'perfume-ai-assistant': true,
  'user-management-system': true,
  'quizify': true,
  'healthmate': true,
  'linkup': true,
  'noir-cafe': false,
  'vip-setup': false,
  'oral-max': false,
  'roll-clash': false,
  'guess-my-number': false,
  'tic-tac-toe': false,
  'eat-u-crave': false,
  'buy-you-want': false,
  'luxurs': false,
  'fakestore': false,
  'forkify': false,
  'newswave': false,
  'atmos': false,
};

export const demoFor = (slug) => (slug in demos ? { src: `/assets/demos/${slug}.mp4`, poster: `/assets/demos/${slug}.jpg`, vtt: demos[slug] ? `/assets/demos/${slug}.vtt` : null } : null);

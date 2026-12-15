/*
 * The flight's timetable, in scroll units: how long the camera travels to each
 * stop and how long it stays. Kept apart from the 3D so the page can set its
 * height and chapter rail before three.js has loaded.
 */
export const routeOf = (n) => {
  const stops = [
    { id: 'top', travel: 0, dwell: 0.7 },
    { id: 'history', travel: 1.3, dwell: 0.8 },
    ...Array.from({ length: n }, (_, i) => ({ id: `p${i}`, travel: i === 0 ? 1.1 : 0.9, dwell: 1.1 })),
    { id: 'head', travel: 1.2, dwell: 0.8 },
  ];
  let t = 0;
  const tl = stops.map((s) => {
    const arrive = t + s.travel;
    const leave = arrive + s.dwell;
    const travelStart = t;
    t = leave;
    return { arrive, leave, travelStart };
  });
  return {
    stops,
    tl,
    total: t,
    marks: stops.map((s, i) => ({ id: s.id, at: i === 0 ? 0 : (tl[i].arrive + tl[i].leave) / 2 / t })),
  };
};

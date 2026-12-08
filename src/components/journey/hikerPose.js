const RAD = Math.PI / 180;
const LEG = 32; // thigh and shin are the same length
const STEP = 54; // trail units covered by one step

/* dist: how far along the trail. pose.walk: 0 standing, 1 walking. pose.cheer: 0–1, arms up at the summit. */
export const poseHiker = (root, dist, pose) => {
  const j = (n) => root.querySelector(`[data-j="${n}"]`);
  const rot = (n, deg, y = 0) => j(n).setAttribute('transform', `translate(0 ${y}) rotate(${deg.toFixed(2)})`);
  const ph = (dist / STEP) * Math.PI;
  const w = pose.walk * (1 - pose.cheer);
  const c = pose.cheer;

  let reach = 0;
  [['nleg', 0], ['fleg', Math.PI]].forEach(([name, o]) => {
    const thigh = w * (-27 * Math.sin(ph + o) - 7);
    const knee = w * (8 + 46 * Math.max(0, Math.cos(ph + o)));
    rot(`${name}-thigh`, thigh);
    rot(`${name}-shin`, knee, LEG);
    reach = Math.max(reach, LEG * Math.cos(thigh * RAD) + LEG * Math.cos((thigh + knee) * RAD));
  });
  // Drop the body so the lower foot always touches the trail, and lean into the climb
  const lean = 6 * w;
  j('body').setAttribute('transform', `translate(0 ${(LEG * 2 - reach).toFixed(2)})`);
  rot('head', lean * 0.4);

  const swing = Math.sin(ph) * w;
  const nu = (1 - c) * (8 + 26 * swing) + c * 118;
  const nf = (1 - c) * -(18 + 22 * w) + c * 22;
  rot('narm-upper', nu);
  rot('narm-fore', nf, 23);
  const fu = (1 - c) * (-26 - 14 * swing) + c * -112;
  const ff = (1 - c) * -38 + c * -25;
  rot('farm-upper', fu);
  rot('farm-fore', ff, 23);
  // The pole stays near upright whatever the arm does
  rot('pole', -(fu + ff) + 6 + 10 * swing);
};

const POSES = [
  { id: "idle", label: "Idle" },
  { id: "wave", label: "Wave" },
  { id: "walk", label: "Walk" },
  { id: "run", label: "Run" },
  { id: "knock", label: "Knock" },
  { id: "swing", label: "Swing" },
  { id: "sit", label: "Sit" },
  { id: "petted", label: "Petted" },
  { id: "point", label: "Point" }
];
const base = () => ({
  armL: [0, -0.18],
  armR: [0, 0.18],
  legL: 0,
  legR: 0,
  bodyY: 0,
  tiltX: 0,
  tiltZ: 0,
  headRoll: 0,
  headYaw: null,
  squash: 1
});
function poseAt(pose, t) {
  const p = base();
  switch (pose) {
    case "idle":
      p.bodyY = Math.sin(t * 2) * 0.015;
      p.headRoll = Math.sin(t * 0.9) * 0.04;
      p.armL = [Math.sin(t * 2) * 0.04, -0.18];
      p.armR = [-Math.sin(t * 2) * 0.04, 0.18];
      break;
    case "wave":
      p.armR = [0, 2.5 + Math.sin(t * 10) * 0.35];
      p.headRoll = 0.1;
      p.bodyY = Math.sin(t * 2) * 0.015;
      break;
    case "walk": {
      const s = Math.sin(t * 9);
      p.armL = [s * 0.5, -0.2];
      p.armR = [-s * 0.5, 0.2];
      p.legL = -s * 0.45;
      p.legR = s * 0.45;
      p.bodyY = Math.abs(Math.cos(t * 9)) * 0.035;
      p.tiltX = 0.06;
      break;
    }
    case "run": {
      const s = Math.sin(t * 14);
      p.armL = [s * 0.9, -0.25];
      p.armR = [-s * 0.9, 0.25];
      p.legL = -s * 0.7;
      p.legR = s * 0.7;
      p.bodyY = Math.abs(Math.cos(t * 14)) * 0.06;
      p.tiltX = 0.18;
      break;
    }
    case "knock": {
      const burst = Math.sin(t * 2.4) > 0.2 ? 1 : 0;
      const k = Math.max(0, Math.sin(t * 18)) * burst;
      p.armR = [-1.35 - 0.3 * k, 0.15];
      p.tiltX = 0.05;
      p.headYaw = 0;
      break;
    }
    case "swing":
      p.armL = [0, -2.75];
      p.armR = [0, 2.75];
      p.legL = Math.sin(t * 3) * 0.4;
      p.legR = Math.sin(t * 3 + 0.4) * 0.4;
      p.tiltZ = Math.sin(t * 2) * 0.22;
      p.bodyY = 0.12;
      break;
    case "sit":
      p.armL = [-0.3, -0.12];
      p.armR = [-0.3, 0.12];
      p.legL = -1.45;
      p.legR = -1.45;
      p.bodyY = -0.36;
      p.headRoll = Math.sin(t) * 0.04;
      break;
    case "petted":
      p.armL = [0, -0.6];
      p.armR = [0, 0.6];
      p.squash = 1 - 0.05 * Math.abs(Math.sin(t * 9));
      p.headRoll = 0.18 + Math.sin(t * 9) * 0.04;
      p.headYaw = 0;
      break;
    case "point":
      p.armL = [0, -1.5];
      p.headYaw = -0.45;
      break;
  }
  return p;
}
export {
  POSES,
  poseAt
};

const SKIN = '#e6b08c';
const HAIR = '#231c1b';
const NAVY = '#1f2f5f';
const NAVY_DARK = '#17244b';
const MUSTARD = '#d09a3c';
const PANTS = '#4a4a50';
const BOOT = '#6b4326';

const Leg = ({ name, far }) => (
  <g data-j={`${name}-thigh`}>
    <path d="M0 0 V32" stroke={far ? '#38383d' : PANTS} strokeWidth="15" strokeLinecap="round" />
    <g data-j={`${name}-shin`}>
      <path d="M0 0 V20" stroke={far ? '#38383d' : PANTS} strokeWidth="13" strokeLinecap="round" />
      <path d="M-7 19 H7 V24 Q17 25 18 32 H-8 Z" fill={far ? '#51321c' : BOOT} />
      <path d="M-8 30 H18 V33 H-8 Z" fill="#2a1a10" />
    </g>
  </g>
);

const Arm = ({ name, far, children }) => (
  <g data-j={`${name}-upper`}>
    <path d="M0 0 V23" stroke={far ? NAVY_DARK : NAVY} strokeWidth="13" strokeLinecap="round" />
    <path d="M-6.5 8 H6.5 M-6.5 13 H6.5" stroke={MUSTARD} strokeWidth="2.5" />
    <g data-j={`${name}-fore`}>
      <path d="M0 0 V9" stroke={far ? NAVY_DARK : NAVY} strokeWidth="11.5" strokeLinecap="round" />
      <path d="M0 11 V20" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      {!far && <path d="M-4.5 16 H4.5" stroke="#cfd3d8" strokeWidth="4" />}
      {children}
      <circle cy="22" r="5.5" fill={SKIN} />
    </g>
  </g>
);

/* Ahmed, about 155 units tall, feet at 0,0 and facing right. poseHiker() moves the joints. */
export const Hiker = () => (
  <g data-j="flip" fill="none" style={{ transition: 'transform 0.28s ease-out' }}>
    <ellipse cx="2" cy="1" rx="26" ry="5" fill="#000" opacity="0.18" />
    <g data-j="body">
      <g data-j="far-upper-anchor" transform="translate(5 -105)">
        <Arm name="farm" far>
          <g transform="translate(0 22)">
            <g data-j="pole">
              <path d="M0 -10 V84" stroke="#c8ccd2" strokeWidth="3" strokeLinecap="round" />
              <path d="M0 -10 V6" stroke="#222" strokeWidth="5" strokeLinecap="round" />
              <path d="M-5 76 H5" stroke="#222" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </g>
        </Arm>
      </g>
      <g transform="translate(2 -64)"><Leg name="fleg" far /></g>
      <g transform="translate(-2 -64)"><Leg name="nleg" /></g>

      {/* backpack and bedroll */}
      <rect x="-37" y="-112" width="27" height="46" rx="10" fill="#b4532f" />
      <rect x="-40" y="-92" width="14" height="22" rx="5" fill="#963f20" />
      <rect x="-38" y="-123" width="28" height="13" rx="6.5" fill="#5f7a55" />
      <path d="M-30 -123 V-110 M-18 -123 V-110" stroke="#3f5438" strokeWidth="2.5" />

      {/* polo */}
      <path d="M-14 -108 Q-14 -114 -6 -115 H7 Q15 -113 16 -104 L14 -62 Q0 -57 -13 -62 Z" fill={NAVY} />
      <path d="M-13.6 -93 H15.4 L15 -80 H-13.3 Z" fill={MUSTARD} />
      <path d="M-13.6 -89 H15.3 M-13.5 -84.5 H15.2" stroke={NAVY} strokeWidth="1.6" />
      <path d="M-8 -113 Q-16 -92 -10 -74" stroke="#7a3219" strokeWidth="5" strokeLinecap="round" />

      {/* head */}
      <g data-j="head">
        <path d="M-4 -120 H8 V-109 Q2 -105 -4 -109 Z" fill="#c88f6b" />
        <path d="M-7 -115 L3 -108 L12 -115 L14 -108 L4 -102 L-9 -109 Z" fill="#2c4f86" />
        <path d="M-13 -142 Q-13 -156 4 -156 Q22 -156 22 -142 L23 -138 L27 -131 Q27 -129 23 -129 V-122 Q20 -113 8 -113 Q-9 -114 -13 -130 Z" fill={SKIN} />
        {/* beard, then moustache and mouth over it */}
        <path d="M-9 -136 Q-4 -136 -3 -129 Q0 -121 9 -122 Q18 -126 24 -124 Q25 -112 19 -106 Q9 -102 0 -109 Q-10 -117 -9 -138 Z" fill={HAIR} />
        <path d="M14 -127 Q19 -130 25 -126 L24 -123 Q19 -126 14 -124 Z" fill={HAIR} />
        <path d="M15 -122 Q19 -117.5 24 -121.5" stroke="#c9756a" strokeWidth="2.4" strokeLinecap="round" />
        {/* eye and brow */}
        <ellipse cx="16.5" cy="-138" rx="2" ry="2.6" fill="#1a1413" />
        <path d="M11 -145 Q16 -148 22 -146" stroke={HAIR} strokeWidth="2.8" strokeLinecap="round" />
        {/* hair: faded sides, full on top and lifted at the front */}
        <path d="M-14 -150 L3 -152 Q1 -143 -1 -136 L-6 -128 L-11 -122 Q-16 -134 -14 -150 Z" fill="#3b2f2b" />
        <path d="M-14 -143 Q-18 -152 -14 -160 Q-9 -168 2 -169 L6 -172 L9 -169 Q16 -174 24 -171 L22 -168 Q31 -166 30 -158 L26 -160 Q27 -154 23 -151 Q21 -156 17 -156 Q11 -154 8 -150 Q5 -152 3 -148 Q1 -145 -1 -142 Q-7 -147 -14 -143 Z" fill={HAIR} />
        <path d="M2 -160 Q12 -167 24 -164 M-8 -154 Q-4 -161 4 -164" stroke="#4a3d3a" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="-4" cy="-134" rx="4" ry="6" fill="#d39972" />
      </g>

      <g transform="translate(-2 -105)"><Arm name="narm" /></g>
    </g>
  </g>
);

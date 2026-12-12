// All art is drawn in code: layered SVG silhouettes for the drowned things,
// the keepers, card icons and the tower itself. No image files, no network.

const eye = (x, y, r = 4, c = '#ffd98a') =>
  `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${c}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

const CREATURES = {
  gull: (h) => `
    <path d="M100 96 Q40 40 14 78 Q52 84 74 108 Z" fill="hsl(${h} 30% 72%)"/>
    <path d="M100 96 Q160 40 186 78 Q148 84 126 108 Z" fill="hsl(${h} 30% 62%)"/>
    <ellipse cx="100" cy="112" rx="30" ry="24" fill="hsl(${h} 35% 82%)"/>
    <circle cx="100" cy="84" r="17" fill="hsl(${h} 35% 88%)"/>
    <path d="M100 88 L128 96 L100 102 Z" fill="#e8a33d"/>${eye(94, 80, 3.4, '#1c2733')}
    <path d="M84 134 l-4 18 M112 134 l4 18" stroke="#e8a33d" stroke-width="4" stroke-linecap="round"/>`,
  rat: (h) => `
    <path d="M150 128 Q196 138 188 104" stroke="hsl(${h} 30% 45%)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="98" cy="116" rx="52" ry="30" fill="hsl(${h} 22% 38%)"/>
    <path d="M52 108 Q22 116 34 128 Q52 132 66 124 Z" fill="hsl(${h} 25% 46%)"/>
    <circle cx="72" cy="86" r="13" fill="hsl(${h} 25% 44%)"/><circle cx="72" cy="86" r="6" fill="hsl(${h} 45% 62%)"/>
    ${eye(52, 108, 4, '#ff7a5c')}
    <path d="M40 124 l-14 4 M42 130 l-12 8" stroke="#cfd8dc" stroke-width="2"/>`,
  crab: (h) => `
    <path d="M30 140 l-18 16 M48 148 l-12 18 M170 140 l18 16 M152 148 l12 18" stroke="hsl(${h} 55% 38%)" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="100" cy="118" rx="58" ry="36" fill="hsl(${h} 60% 46%)"/>
    <path d="M48 104 Q100 78 152 104" stroke="hsl(${h} 65% 58%)" stroke-width="6" fill="none"/>
    <circle cx="34" cy="82" r="24" fill="hsl(${h} 62% 50%)"/><circle cx="166" cy="82" r="24" fill="hsl(${h} 62% 50%)"/>
    <circle cx="34" cy="82" r="10" fill="#ffd98a" opacity="0.9"/><circle cx="166" cy="82" r="10" fill="#ffd98a" opacity="0.9"/>
    <path d="M88 92 v-20 M112 92 v-20" stroke="hsl(${h} 55% 40%)" stroke-width="5"/>${eye(88, 68, 4)}${eye(112, 68, 4)}`,
  eel: (h) => `
    <path d="M60 168 Q40 110 84 92 Q128 74 112 34" stroke="hsl(${h} 45% 34%)" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M60 168 Q40 110 84 92 Q128 74 112 34" stroke="hsl(${h} 55% 46%)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="4 14"/>
    <ellipse cx="116" cy="30" rx="20" ry="15" fill="hsl(${h} 48% 40%)"/>
    <path d="M128 36 q14 4 8 12 q-10 2 -16 -4" fill="#e8f6f0"/>${eye(112, 26, 4, '#b8ffd9')}
    <path d="M92 52 l-16 -18 M98 44 l-6 -24" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/>`,
  keeper: (h) => `
    <path d="M100 34 L132 168 L68 168 Z" fill="hsl(${h} 32% 30%)"/>
    <path d="M100 34 L118 168 L82 168 Z" fill="hsl(${h} 36% 38%)"/>
    <circle cx="100" cy="52" r="19" fill="hsl(${h} 28% 66%)"/>
    <path d="M76 44 Q100 22 124 44 L118 34 Q100 26 82 34 Z" fill="hsl(${h} 40% 22%)"/>
    ${eye(93, 52, 3)}${eye(107, 52, 3)}
    <path d="M124 84 L152 108" stroke="hsl(${h} 30% 50%)" stroke-width="9" stroke-linecap="round"/>
    <rect x="142" y="104" width="22" height="30" rx="4" fill="#2b3440" stroke="#c9a24d" stroke-width="3"/>
    <circle cx="153" cy="119" r="7" fill="#ffd98a"/>`,
  bell: (h) => `
    <path d="M100 26 Q142 40 140 96 L152 122 L48 122 L60 96 Q58 40 100 26 Z" fill="hsl(${h} 34% 44%)"/>
    <path d="M74 44 Q64 82 68 112" stroke="hsl(${h} 45% 62%)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="134" r="13" fill="hsl(${h} 40% 34%)"/>
    <path d="M48 122 h104" stroke="#c9a24d" stroke-width="5"/>
    ${eye(86, 82, 4.5, '#d9c8ff')}${eye(114, 82, 4.5, '#d9c8ff')}
    <path d="M84 104 q16 8 32 0" stroke="#141a24" stroke-width="4" fill="none"/>`,
  moth: (h) => `
    <ellipse cx="52" cy="84" rx="42" ry="26" fill="hsl(${h} 55% 62%)" transform="rotate(-24 52 84)"/>
    <ellipse cx="148" cy="84" rx="42" ry="26" fill="hsl(${h} 55% 55%)" transform="rotate(24 148 84)"/>
    <ellipse cx="60" cy="128" rx="30" ry="18" fill="hsl(${h} 48% 50%)" transform="rotate(20 60 128)"/>
    <ellipse cx="140" cy="128" rx="30" ry="18" fill="hsl(${h} 48% 45%)" transform="rotate(-20 140 128)"/>
    <circle cx="48" cy="78" r="9" fill="hsl(${h} 70% 30%)"/><circle cx="152" cy="78" r="9" fill="hsl(${h} 70% 30%)"/>
    <ellipse cx="100" cy="108" rx="15" ry="38" fill="hsl(${h} 35% 34%)"/>
    ${eye(94, 76, 3.6)}${eye(106, 76, 3.6)}
    <path d="M92 66 Q76 44 60 42 M108 66 Q124 44 140 42" stroke="hsl(${h} 40% 40%)" stroke-width="4" fill="none"/>`,
  admiral: (h) => `
    <path d="M100 40 L138 172 L62 172 Z" fill="hsl(${h} 38% 28%)"/>
    <path d="M78 70 h44 M74 96 h52 M70 122 h60" stroke="#c9a24d" stroke-width="5"/>
    <circle cx="100" cy="54" r="20" fill="hsl(${h} 24% 64%)"/>
    <path d="M64 46 Q100 18 136 46 L128 32 Q100 24 72 32 Z" fill="hsl(${h} 45% 20%)"/>
    <path d="M84 66 Q100 92 116 66 L112 88 Q100 96 88 88 Z" fill="hsl(${h} 18% 78%)"/>
    ${eye(92, 52, 3.4, '#ffb3a0')}${eye(108, 52, 3.4, '#ffb3a0')}
    <path d="M128 84 L172 52" stroke="#d7dee6" stroke-width="6" stroke-linecap="round"/>
    <path d="M66 88 L38 118" stroke="hsl(${h} 30% 46%)" stroke-width="10" stroke-linecap="round"/>`,
  mother: (h) => `
    <path d="M52 170 Q30 96 78 78 Q126 60 104 22" stroke="hsl(${h} 42% 30%)" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M148 170 Q172 104 128 84 Q92 68 128 34" stroke="hsl(${h} 48% 38%)" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M100 172 Q100 120 100 84" stroke="hsl(${h} 52% 44%)" stroke-width="26" fill="none" stroke-linecap="round"/>
    <ellipse cx="104" cy="20" rx="19" ry="14" fill="hsl(${h} 45% 36%)"/>
    <ellipse cx="132" cy="30" rx="16" ry="12" fill="hsl(${h} 50% 42%)"/>
    <ellipse cx="100" cy="72" rx="21" ry="16" fill="hsl(${h} 55% 48%)"/>
    ${eye(98, 16, 3.6, '#c8ffd9')}${eye(128, 26, 3.2, '#c8ffd9')}${eye(94, 68, 4, '#eaffb0')}${eye(108, 68, 4, '#eaffb0')}`,
  fog: (h) => `
    <ellipse cx="100" cy="104" rx="78" ry="62" fill="hsl(${h} 30% 52%)" opacity="0.55"/>
    <ellipse cx="66" cy="86" rx="48" ry="40" fill="hsl(${h} 34% 62%)" opacity="0.6"/>
    <ellipse cx="136" cy="82" rx="50" ry="42" fill="hsl(${h} 28% 46%)" opacity="0.6"/>
    <ellipse cx="100" cy="128" rx="62" ry="40" fill="hsl(${h} 36% 68%)" opacity="0.5"/>
    <path d="M58 150 q14 18 6 30 M100 158 q4 18 -4 28 M142 150 q-12 18 -4 30" stroke="hsl(${h} 30% 58%)" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.55"/>
    ${eye(80, 96, 6, '#ffe9b0')}${eye(122, 96, 6, '#ffe9b0')}
    <path d="M78 128 q22 12 44 0" stroke="#101722" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  maren: (h) => `
    <path d="M100 40 L134 176 L66 176 Z" fill="hsl(${h} 55% 34%)"/>
    <path d="M100 40 L118 176 L84 176 Z" fill="hsl(${h} 62% 42%)"/>
    <circle cx="100" cy="56" r="20" fill="#e8b98d"/>
    <path d="M78 52 Q82 28 100 28 Q120 28 122 54 Q112 40 100 40 Q88 40 78 52Z" fill="#4a3226"/>
    ${eye(93, 56, 3, '#26303a')}${eye(107, 56, 3, '#26303a')}
    <path d="M126 88 L156 112" stroke="#e8b98d" stroke-width="10" stroke-linecap="round"/>
    <rect x="146" y="106" width="26" height="36" rx="5" fill="#232b36" stroke="#e0aa4e" stroke-width="3.5"/>
    <circle cx="159" cy="124" r="9" fill="#ffd98a"/><circle cx="159" cy="124" r="17" fill="#ffd98a" opacity="0.28"/>`,
  ivo: (h) => `
    <path d="M100 44 L130 176 L70 176 Z" fill="hsl(${h} 45% 28%)"/>
    <path d="M100 44 L114 176 L88 176 Z" fill="hsl(${h} 52% 36%)"/>
    <circle cx="100" cy="58" r="19" fill="#c98e64"/>
    <path d="M76 58 Q100 30 124 58 L124 46 Q100 34 76 46Z" fill="hsl(${h} 50% 20%)"/>
    <path d="M80 66 h40 l-4 14 h-32Z" fill="hsl(${h} 55% 24%)"/>
    ${eye(93, 58, 3, '#1d2a24')}${eye(107, 58, 3, '#1d2a24')}
    <path d="M124 92 L158 78" stroke="#c98e64" stroke-width="9" stroke-linecap="round"/>
    <path d="M156 78 l22 -12" stroke="#d7dee6" stroke-width="5" stroke-linecap="round"/>
    <circle cx="66" cy="118" r="8" fill="#9fe8b0" opacity="0.85"/>`,
};

export function creatureSvg(art, hue, cls = '') {
  const draw = CREATURES[art] || CREATURES.fog;
  return `<svg class="creature ${cls}" viewBox="0 0 200 190" aria-hidden="true">${draw(hue)}</svg>`;
}

// Simple geometric glyphs for cards, relics and potions.
const GLYPHS = {
  flame: 'M50 8 Q78 40 66 66 Q58 84 50 84 Q42 84 34 66 Q22 40 50 8Z',
  shield: 'M50 8 L84 20 V48 Q84 78 50 92 Q16 78 16 48 V20Z',
  needle: 'M78 10 L30 74 L40 82 L84 26Z M24 84 a7 7 0 1 0 .1 0Z',
  drop: 'M50 8 Q78 46 78 64 a28 28 0 1 1 -56 0 Q22 46 50 8Z',
  harpoon: 'M20 84 L72 22 M72 22 l-20 2 M72 22 l-2 20 M30 66 l10 10',
  wave: 'M6 38 Q26 18 46 38 T86 38 M6 64 Q26 44 46 64 T86 64',
  shell: 'M18 78 a34 34 0 0 1 64 0Z M30 78 a22 22 0 0 1 40 0 M50 44 v34',
  hook: 'M62 10 v44 a18 18 0 1 1 -34 -8 M62 10 l14 12 M62 10 l-14 12',
  spray: 'M18 82 L44 44 M44 44 l-4 -20 M44 44 l16 -14 M44 44 l22 -2 M66 18 a5 5 0 1 0 .1 0 M84 34 a5 5 0 1 0 .1 0 M76 58 a5 5 0 1 0 .1 0',
  anchor: 'M50 14 v56 M28 34 h44 M22 58 a30 30 0 0 0 56 0 M22 58 l-4 -14 M22 58 l14 -4 M78 58 l4 -14 M78 58 l-14 -4',
  salt: 'M28 82 L50 18 L72 82 M36 60 h28 M42 42 h16',
  flare: 'M50 6 v26 M22 20 l16 16 M78 20 L62 36 M14 52 h24 M86 52 H62 M50 44 a14 14 0 1 0 .1 0',
  plank: 'M14 30 h72 v16 H14Z M14 56 h72 v16 H14Z',
  breath: 'M14 38 h44 a12 12 0 1 0 -12 -12 M10 62 h56 a12 12 0 1 1 -12 12',
  wick: 'M50 88 V46 M50 46 Q66 30 54 12 Q40 30 50 46',
  tar: 'M24 84 a28 28 0 1 1 52 0Z M40 40 q4 -14 -4 -24 M62 40 q-4 -14 4 -24',
  stone: 'M22 74 L34 34 L64 22 L84 48 L76 78Z',
  tide: 'M10 70 Q30 50 50 70 T90 70 M50 14 v34 M36 34 l14 14 14 -14',
  furnace: 'M24 88 V36 h52 v52 M24 58 h52 M50 44 q12 12 0 24 q-12 -12 0 -24',
  lens: 'M50 10 a40 40 0 1 0 .1 0 M50 30 a20 20 0 1 0 .1 0',
  lantern: 'M36 22 h28 M40 22 v48 h20 V22 M34 82 h32 M50 34 q10 12 0 24 q-10 -12 0 -24',
  chain: 'M34 66 a16 16 0 1 1 22 -22 M66 34 a16 16 0 1 1 -22 22',
  bloom: 'M50 88 V54 M50 54 Q26 54 24 28 Q50 30 50 54 Q50 30 76 28 Q74 54 50 54',
  wind: 'M10 34 h48 a14 14 0 1 0 -14 -14 M6 60 h62 a14 14 0 1 1 -14 14',
  ladder: 'M34 8 v84 M66 8 v84 M34 30 h32 M34 52 h32 M34 74 h32',
  undertow: 'M50 88 a34 34 0 1 1 34 -34 M84 54 l-2 -18 M84 54 l-18 -4',
  mirror: 'M50 8 a30 34 0 1 0 .1 0 M50 76 v14 M34 92 h32',
  horn: 'M18 42 v18 h14 l40 24 V18 L32 42Z M80 34 q10 16 0 34',
  ledger: 'M28 12 h44 v76 H28Z M28 12 a8 8 0 0 0 0 76 M40 34 h20 M40 50 h20',
  pump: 'M38 88 V40 h24 v48 M50 40 V16 M32 16 h36 M28 88 h44',
  beam: 'M14 50 L86 26 M14 50 L86 74 M14 50 h72 M14 36 v28',
  coal: 'M26 76 L38 36 L64 28 L82 56 L70 82Z M48 58 q8 -10 16 0 q-8 10 -16 0',
  bell: 'M50 16 Q76 28 74 62 L84 78 H16 L26 62 Q24 28 50 16Z M50 86 a7 7 0 1 0 .1 0',
  oath: 'M50 88 V30 M28 52 q22 -14 44 0 M50 30 a10 10 0 1 0 .1 0',
  gate: 'M18 88 V22 M82 88 V22 M18 22 h64 M18 46 h64 M18 70 h64 M50 22 v66',
  match: 'M30 86 L64 34 M64 34 a12 12 0 1 0 -8 -16 a12 12 0 0 0 8 16',
  pages: 'M26 14 h48 v72 H26Z M38 32 h24 M38 48 h18 M38 64 h24',
  key: 'M36 64 a22 22 0 1 1 16 -16 M50 50 L84 16 M70 30 l12 12 M58 42 l10 10',
  feather: 'M76 12 Q30 22 22 78 Q70 70 76 12Z M26 74 Q46 44 70 20',
  heart: 'M50 84 Q14 58 22 32 Q30 12 50 28 Q70 12 78 32 Q86 58 50 84Z',
  glass: 'M34 12 h32 M38 12 q-6 22 6 34 q-12 12 -6 34 h24 q6 -22 -6 -34 q12 -12 6 -34',
  boot: 'M34 10 h26 v44 l26 14 v16 H34Z',
  lung: 'M46 14 v30 Q22 50 24 82 Q44 88 46 64 M54 14 v30 q24 6 22 38 Q56 88 54 64',
  coat: 'M36 14 L18 34 L30 44 V88 h40 V44 l12 -10 L64 14 Q50 26 36 14Z',
  coin: 'M50 12 a38 38 0 1 0 .1 0 M50 30 v40 M38 40 q12 -8 24 0 q-12 10 -24 2 q12 8 24 0',
  pocket: 'M22 26 h56 l-8 58 H30Z M22 26 q28 18 56 0',
  flask: 'M42 12 h16 M46 12 v22 L28 72 a10 10 0 0 0 9 14 h26 a10 10 0 0 0 9 -14 L54 34 V12 M34 60 h32',
};

export function iconSvg(name, hue = 40, cls = '') {
  const d = GLYPHS[name] || GLYPHS.flame;
  return `<svg class="glyph ${cls}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="${d}" fill="hsl(${hue} 70% 62% / 0.22)" stroke="hsl(${hue} 80% 72%)"
      stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// The tower interior behind every screen: arches, a drowned stair, water
// creeping up the walls, and the great lamp far above.
export function towerBackdrop(floor = 0, mood = 'calm') {
  const waterY = 662 - floor * 6;
  const lampGlow = mood === 'boss' ? 0.12 : 0.5;
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 270;
    arches += `<path d="M${x} 640 V300 Q${x + 95} 190 ${x + 190} 300 V640" fill="none"
      stroke="#2e4a5a" stroke-width="26" opacity="0.55"/>`;
  }
  let rungs = '';
  for (let i = 0; i < 9; i++) {
    const y = 120 + i * 62, x = 1120 - i * 26;
    rungs += `<rect x="${x}" y="${y}" width="150" height="12" rx="5" fill="#33505f" opacity="0.8"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d2733"/><stop offset="0.55" stop-color="#0a1a26"/>
        <stop offset="1" stop-color="#06121c"/>
      </linearGradient>
      <radialGradient id="lamp" cx="0.5" cy="0.08" r="0.75">
        <stop offset="0" stop-color="#ffd98a" stop-opacity="${lampGlow}"/>
        <stop offset="0.4" stop-color="#e8a33d" stop-opacity="${lampGlow * 0.35}"/>
        <stop offset="1" stop-color="#e8a33d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#sea)"/>
    ${arches}${rungs}
    <rect width="1280" height="800" fill="url(#lamp)"/>
    <circle cx="640" cy="58" r="26" fill="#ffe9b0" opacity="${mood === 'boss' ? 0.25 : 0.95}"/>
    <path d="M0 ${waterY} Q160 ${waterY - 14} 320 ${waterY} T640 ${waterY} T960 ${waterY} T1280 ${waterY}
             V800 H0 Z" fill="#0e3a4a" opacity="0.72"/>
    <path d="M0 ${waterY + 26} Q200 ${waterY + 12} 400 ${waterY + 26} T800 ${waterY + 26} T1280 ${waterY + 26}
             V800 H0 Z" fill="#082633" opacity="0.85"/>
    ${[180, 420, 860, 1100].map((x, i) =>
      `<circle cx="${x}" cy="${waterY + 60 + (i % 2) * 46}" r="${5 + i}" fill="#bfe6f2" opacity="0.35"/>`).join('')}
  </svg>`;
}

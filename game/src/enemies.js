// The drowned things that haunt the tower. Every enemy telegraphs its next
// move as an intent, so a turn is a planning problem, not a coin flip.
// Intent kinds: attack (dmg x hits), defend (Guard), buff (Stoke),
// debuff (Dimmed/Cracked on you), curse (shuffles a curse into your deck),
// heal, summon, charge (a big hit next turn).

export const ENEMIES = {
  gull_shade: {
    name: 'Gull Shade', art: 'gull', hue: 200, hp: [26, 32], tier: 1,
    blurb: 'It still circles a lamp that went out years ago.',
    moves: [
      { kind: 'attack', dmg: 6, w: 3, label: 'Peck' },
      { kind: 'attack', dmg: 3, hits: 2, w: 2, label: 'Wing Buffet' },
      { kind: 'debuff', weak: 1, w: 1, label: 'Shriek' },
    ],
  },
  bilge_rat: {
    name: 'Bilge Rat', art: 'rat', hue: 95, hp: [20, 26], tier: 1,
    blurb: 'Fat on candle ends and other people\'s rations.',
    moves: [
      { kind: 'attack', dmg: 5, w: 3, label: 'Gnaw' },
      { kind: 'attack', dmg: 9, w: 1, label: 'Lunge' },
      { kind: 'defend', block: 6, w: 1, label: 'Burrow' },
    ],
  },
  lantern_crab: {
    name: 'Lantern Crab', art: 'crab', hue: 22, hp: [34, 42], tier: 1,
    blurb: 'It carries a stolen light in each claw.',
    moves: [
      { kind: 'attack', dmg: 7, w: 3, label: 'Claw Snap' },
      { kind: 'defend', block: 9, w: 2, label: 'Shell Up' },
      { kind: 'attack', dmg: 5, hits: 2, w: 1, label: 'Double Snap' },
    ],
  },
  eel_priest: {
    name: 'Eel Priest', art: 'eel', hue: 160, hp: [38, 46], tier: 2,
    blurb: 'It preaches to the tide. The tide listens.',
    moves: [
      { kind: 'attack', dmg: 8, w: 2, label: 'Shock Sermon' },
      { kind: 'buff', strength: 2, w: 1, label: 'Conduct' },
      { kind: 'debuff', vuln: 2, w: 1, label: 'Mark of Salt' },
      { kind: 'attack', dmg: 4, hits: 3, w: 1, label: 'Arc Lashes' },
    ],
  },
  drowned_keeper: {
    name: 'Drowned Keeper', art: 'keeper', hue: 215, hp: [48, 58], tier: 2,
    blurb: 'The last keeper but one. He never clocked out.',
    moves: [
      { kind: 'attack', dmg: 9, w: 3, label: 'Lantern Swing' },
      { kind: 'defend', block: 12, w: 1, label: 'Bar the Door' },
      { kind: 'curse', w: 1, label: 'Soak the Logbook' },
      { kind: 'attack', dmg: 12, w: 1, label: 'Grudge' },
    ],
  },
  bell_wraith: {
    name: 'Bell Wraith', art: 'bell', hue: 255, hp: [44, 52], tier: 2,
    blurb: 'Every toll is a name. Yours is coming up.',
    moves: [
      { kind: 'attack', dmg: 9, w: 2, label: 'Toll' },
      { kind: 'debuff', weak: 2, w: 1, label: 'Deafening' },
      { kind: 'charge', w: 1, label: 'Gathering Peal' },
      { kind: 'attack', dmg: 16, w: 0, label: 'Final Peal', afterCharge: true },
    ],
  },
  chart_moth: {
    name: 'Chart Moth', art: 'moth', hue: 45, hp: [30, 38], tier: 2,
    blurb: 'It eats coastlines and excretes shallows.',
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, w: 2, label: 'Wing Dust' },
      { kind: 'heal', amount: 8, w: 1, label: 'Eat a Map' },
      { kind: 'attack', dmg: 11, w: 2, label: 'Dive' },
    ],
  },
  // ---- elites -------------------------------------------------------------
  admiral_wreck: {
    name: 'The Wreck Admiral', art: 'admiral', hue: 0, hp: [84, 94], tier: 3, elite: true,
    blurb: 'He went down with his ship and kept the rank.',
    moves: [
      { kind: 'attack', dmg: 12, w: 3, label: 'Cutlass Arc' },
      { kind: 'buff', strength: 2, w: 1, label: 'Rally the Drowned' },
      { kind: 'attack', dmg: 6, hits: 3, w: 2, label: 'Broadside' },
      { kind: 'defend', block: 14, w: 1, label: 'Bulkhead' },
    ],
  },
  mother_of_eels: {
    name: 'Mother of Eels', art: 'mother', hue: 140, hp: [78, 88], tier: 3, elite: true,
    blurb: 'A knot of patience with a thousand mouths.',
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, w: 2, label: 'Twin Strike' },
      { kind: 'summon', summon: 'eel_priest', w: 1, label: 'Spawn' },
      { kind: 'debuff', vuln: 2, weak: 1, w: 1, label: 'Venom Mist' },
      { kind: 'attack', dmg: 16, w: 1, label: 'Constrict' },
    ],
  },
  // ---- boss ---------------------------------------------------------------
  the_fog_itself: {
    name: 'The Fog Itself', art: 'fog', hue: 230, hp: [188, 188], tier: 4, boss: true,
    blurb: 'It is not hiding the light. It is replacing it.',
    moves: [
      { kind: 'attack', dmg: 12, w: 3, label: 'Cold Front' },
      { kind: 'attack', dmg: 7, hits: 3, w: 2, label: 'Needle Rain' },
      { kind: 'debuff', weak: 2, vuln: 1, w: 1, label: 'Whiteout' },
      { kind: 'buff', strength: 3, w: 1, label: 'Thicken' },
      { kind: 'charge', w: 1, label: 'The Long Dark' },
      { kind: 'attack', dmg: 26, w: 0, label: 'Swallow the Light', afterCharge: true },
    ],
  },
};

export function spawnEnemy(rng, id, floor) {
  const d = ENEMIES[id];
  const scale = d.boss ? 1 : 1 + Math.max(0, floor - 1) * (d.elite ? 0.015 : 0.03);
  const hp = Math.round(rng.int(d.hp[0], d.hp[1]) * scale);
  return {
    id, name: d.name, art: d.art, hue: d.hue, blurb: d.blurb,
    hp, maxHp: hp, block: 0, strength: 0, vuln: 0, weak: 0, rot: 0,
    intent: null, lastMove: null, charged: false, elite: !!d.elite, boss: !!d.boss,
    flash: 0, dead: false,
  };
}

export function chooseIntent(rng, enemy, turn) {
  const d = ENEMIES[enemy.id];
  if (enemy.charged) {
    enemy.charged = false;
    const big = d.moves.find((m) => m.afterCharge) || d.moves[0];
    enemy.intent = { ...big };
    enemy.lastMove = big.label;
    return enemy.intent;
  }
  const pool = d.moves.filter((m) => m.w > 0 && !(turn === 1 && m.kind === 'buff'));
  const entries = pool.map((m) => [m, m.label === enemy.lastMove ? m.w * 0.35 : m.w]);
  const move = rng.weighted(entries);
  enemy.intent = { ...move };
  enemy.lastMove = move.label;
  return enemy.intent;
}

export function intentText(enemy) {
  const i = enemy.intent;
  if (!i) return '…';
  const dmg = i.dmg ? Math.max(0, i.dmg + enemy.strength) : 0;
  switch (i.kind) {
    case 'attack': return `⚔ ${dmg}${i.hits > 1 ? `×${i.hits}` : ''} ${i.label}`;
    case 'defend': return `⛨ Guard ${i.block} · ${i.label}`;
    case 'buff': return `▲ Stoke +${i.strength} · ${i.label}`;
    case 'debuff': return `▼ ${[i.weak ? `Dimmed ${i.weak}` : '', i.vuln ? `Cracked ${i.vuln}` : ''].filter(Boolean).join(', ')} · ${i.label}`;
    case 'curse': return `✒ Curse · ${i.label}`;
    case 'heal': return `✚ Heal ${i.amount} · ${i.label}`;
    case 'summon': return `✦ Summon · ${i.label}`;
    case 'charge': return `◉ Charging… · ${i.label}`;
    default: return i.label;
  }
}

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['the_fog_itself'];
  if (kind === 'elite') return [rng.pick(['admiral_wreck', 'mother_of_eels'])];
  const t1 = ['gull_shade', 'bilge_rat', 'lantern_crab'];
  const t2 = ['eel_priest', 'drowned_keeper', 'bell_wraith', 'chart_moth'];
  if (floor <= 2) return rng.chance(0.5) ? [rng.pick(t1)] : [rng.pick(t1), rng.pick(t1)];
  if (floor <= 6) return rng.weighted([
    [[rng.pick(t1), rng.pick(t1)], 3],
    [[rng.pick(t2)], 2],
    [[rng.pick(t1), rng.pick(t2)], 2],
  ]);
  return rng.weighted([
    [[rng.pick(t2), rng.pick(t1)], 3],
    [[rng.pick(t2), rng.pick(t2)], 2],
    [[rng.pick(t1), rng.pick(t1), rng.pick(t1)], 2],
    [[rng.pick(t2), rng.pick(t1), rng.pick(t1)], 2],
  ]);
}

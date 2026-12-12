// The card pool. A card is data: cost, type, rarity and an effect bundle the
// combat engine interprets (damage, Guard, draw, Flame, statuses...).
// `u` holds the upgraded (+) values; text is generated from the numbers so a
// card can never promise something it does not do.
//
// Statuses, in Lanternfall's own words:
//   Stoke   +N damage on every hit you deal
//   Cracked takes 50% more damage      Dimmed deals 25% less damage
//   Rot     loses N HP at the start of its turn, then Rot falls by 1
//   Guard   blocks damage until your next turn

const C = (name, cost, type, rarity, target, icon, hue, v, u, extra = {}) =>
  ({ name, cost, type, rarity, target, icon, hue, v, u, ...extra });

export const CARDS = {
  // ---- starters -----------------------------------------------------------
  lamp_strike: C('Lamp Strike', 1, 'attack', 'starter', 'enemy', 'flame', 32, { dmg: 6 }, { dmg: 9 }),
  brace:       C('Brace the Door', 1, 'skill', 'starter', 'none', 'shield', 205, { block: 5 }, { block: 8 }),
  wick_jab:    C('Wick Jab', 0, 'attack', 'starter', 'enemy', 'needle', 45, { dmg: 4 }, { dmg: 6 }),
  oil_slick:   C('Oil Slick', 1, 'skill', 'starter', 'enemy', 'drop', 150, { weak: 2 }, { weak: 3 }),
  // ---- common attacks -----------------------------------------------------
  rusty_harpoon: C('Rusty Harpoon', 1, 'attack', 'common', 'enemy', 'harpoon', 18, { dmg: 8 }, { dmg: 11 }),
  twin_tides:    C('Twin Tides', 1, 'attack', 'common', 'enemy', 'wave', 195, { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  barnacle_slam: C('Barnacle Slam', 1, 'attack', 'common', 'enemy', 'shell', 160, { dmg: 6, block: 4 }, { dmg: 8, block: 6 }),
  gaff_hook:     C('Gaff Hook', 1, 'attack', 'common', 'enemy', 'hook', 8, { dmg: 5, vuln: 1 }, { dmg: 7, vuln: 2 }),
  bilge_spray:   C('Bilge Spray', 1, 'attack', 'common', 'all', 'spray', 130, { dmg: 5 }, { dmg: 7 }),
  keel_breaker:  C('Keel Breaker', 2, 'attack', 'common', 'enemy', 'anchor', 220, { dmg: 13 }, { dmg: 17 }),
  salt_cut:      C('Salt Cut', 1, 'attack', 'common', 'enemy', 'salt', 90, { dmg: 4, rot: 3 }, { dmg: 5, rot: 4 }),
  flare_shot:    C('Flare Shot', 0, 'attack', 'common', 'enemy', 'flare', 40, { dmg: 3, draw: 1 }, { dmg: 5, draw: 1 }, { exhaust: true }),
  // ---- common skills ------------------------------------------------------
  caulk_seams:  C('Caulk the Seams', 1, 'skill', 'common', 'none', 'plank', 30, { block: 7 }, { block: 10 }),
  deep_breath:  C('Deep Breath', 0, 'skill', 'common', 'none', 'breath', 185, { draw: 2 }, { draw: 3 }, { exhaust: true }),
  trim_wick:    C('Trim the Wick', 0, 'skill', 'common', 'none', 'wick', 48, { energy: 1 }, { energy: 2 }, { exhaust: true }),
  tar_pitch:    C('Tar Pitch', 1, 'skill', 'common', 'enemy', 'tar', 260, { weak: 2, vuln: 1 }, { weak: 3, vuln: 2 }),
  ballast:      C('Ballast', 2, 'skill', 'common', 'none', 'stone', 210, { block: 12 }, { block: 16 }),
  read_tide:    C('Read the Tide', 1, 'skill', 'common', 'none', 'tide', 200, { block: 4, draw: 1 }, { block: 6, draw: 2 }),
  // ---- uncommon -----------------------------------------------------------
  stoke_furnace: C('Stoke the Furnace', 1, 'power', 'uncommon', 'none', 'furnace', 25, { strength: 2 }, { strength: 3 }),
  glass_lens:    C('Glass Lens', 1, 'power', 'uncommon', 'none', 'lens', 55, { lens: 1 }, { lens: 2 }),
  storm_lantern: C('Storm Lantern', 2, 'attack', 'uncommon', 'all', 'lantern', 38, { dmg: 9, weak: 1 }, { dmg: 12, weak: 2 }),
  dredge_chain:  C('Dredge Chain', 2, 'attack', 'uncommon', 'enemy', 'chain', 230, { dmg: 7, hits: 3 }, { dmg: 9, hits: 3 }),
  rot_bloom:     C('Rot Bloom', 1, 'skill', 'uncommon', 'enemy', 'bloom', 120, { rot: 6 }, { rot: 9 }),
  second_wind:   C('Second Wind', 1, 'skill', 'uncommon', 'none', 'wind', 170, { heal: 4, draw: 1 }, { heal: 7, draw: 1 }, { exhaust: true }),
  iron_rungs:    C('Iron Rungs', 1, 'skill', 'uncommon', 'none', 'ladder', 215, { block: 6, strength: 1 }, { block: 9, strength: 1 }),
  undertow:      C('Undertow', 1, 'attack', 'uncommon', 'enemy', 'undertow', 190, { dmg: 6, energy: 1 }, { dmg: 9, energy: 1 }),
  mirror_shard:  C('Mirror Shard', 1, 'skill', 'uncommon', 'none', 'mirror', 275, { thorns: 3 }, { thorns: 5 }),
  foghorn:       C('Foghorn Blast', 2, 'attack', 'uncommon', 'all', 'horn', 45, { dmg: 8, vuln: 1 }, { dmg: 11, vuln: 2 }),
  careful_ledger: C('Careful Ledger', 0, 'skill', 'uncommon', 'none', 'ledger', 35, { draw: 1, energy: 1 }, { draw: 2, energy: 1 }, { exhaust: true }),
  bilge_pump:    C('Bilge Pump', 1, 'skill', 'uncommon', 'none', 'pump', 145, { blockPerRot: 2 }, { blockPerRot: 3 }),
  // ---- rare ---------------------------------------------------------------
  lighthouse_beam: C('Lighthouse Beam', 3, 'attack', 'rare', 'all', 'beam', 50, { dmg: 18, vuln: 2 }, { dmg: 24, vuln: 3 }),
  heart_of_coal:   C('Heart of Coal', 2, 'power', 'rare', 'none', 'coal', 15, { strength: 3, maxEnergy: 1 }, { strength: 4, maxEnergy: 1 }),
  drowned_bell:    C('The Drowned Bell', 2, 'attack', 'rare', 'enemy', 'bell', 240, { dmg: 10, rot: 5, weak: 2 }, { dmg: 14, rot: 7, weak: 3 }),
  keeper_oath:     C("Keeper's Oath", 1, 'power', 'rare', 'none', 'oath', 42, { oath: 4 }, { oath: 6 }),
  floodgate:       C('Open the Floodgate', 2, 'attack', 'rare', 'all', 'gate', 205, { dmgPerBlock: 1 }, { dmgPerBlock: 2 }),
  last_match:      C('The Last Match', 0, 'skill', 'rare', 'none', 'match', 28, { energy: 3, draw: 2 }, { energy: 3, draw: 3 }, { exhaust: true }),
  // ---- curses / status (never drafted) ------------------------------------
  soaked_pages: C('Soaked Pages', 1, 'skill', 'curse', 'none', 'pages', 220, {}, {}, { curse: true }),
  barnacle_curse: C('Clinging Barnacle', 0, 'skill', 'curse', 'none', 'shell', 160, { selfDmg: 2 }, { selfDmg: 2 }, { curse: true }),
};

export const DRAFTABLE = Object.keys(CARDS).filter((id) =>
  ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));

let uid = 1;
export const makeCard = (id, up = false) => ({ uid: uid++, id, up });
export const cardDef = (inst) => CARDS[inst.id];
export const cardValues = (inst) => ({ ...CARDS[inst.id].v, ...(inst.up ? CARDS[inst.id].u : {}) });
export const cardName = (inst) => CARDS[inst.id].name + (inst.up ? '+' : '');

export function cardText(inst) {
  const d = CARDS[inst.id], v = cardValues(inst), lines = [];
  if (d.curse) lines.push(inst.id === 'soaked_pages' ? 'Unreadable. Does nothing.' : `Take ${v.selfDmg} damage.`);
  if (v.dmg) lines.push(`Deal ${v.dmg}${v.hits > 1 ? ` × ${v.hits}` : ''} damage${d.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (v.dmgPerBlock) lines.push(`Deal damage to ALL enemies equal to ${v.dmgPerBlock}× your Guard.`);
  if (v.block) lines.push(`Gain ${v.block} Guard.`);
  if (v.blockPerRot) lines.push(`Gain ${v.blockPerRot} Guard for each Rot on all enemies.`);
  if (v.vuln) lines.push(`Apply ${v.vuln} Cracked${d.target === 'all' ? ' to ALL' : ''}.`);
  if (v.weak) lines.push(`Apply ${v.weak} Dimmed${d.target === 'all' ? ' to ALL' : ''}.`);
  if (v.rot) lines.push(`Apply ${v.rot} Rot.`);
  if (v.strength) lines.push(`Gain ${v.strength} Stoke.`);
  if (v.lens) lines.push(`Draw ${v.lens} extra card${v.lens > 1 ? 's' : ''} each turn.`);
  if (v.oath) lines.push(`Gain ${v.oath} Guard at the start of each turn.`);
  if (v.maxEnergy) lines.push(`Gain 1 max Flame each turn.`);
  if (v.thorns) lines.push(`Attackers take ${v.thorns} damage this combat.`);
  if (v.heal) lines.push(`Heal ${v.heal} HP.`);
  if (v.draw) lines.push(`Draw ${v.draw} card${v.draw > 1 ? 's' : ''}.`);
  if (v.energy) lines.push(`Gain ${v.energy} Flame.`);
  if (d.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export function draftChoices(rng, count = 3, rareBoost = 0) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 62], ['uncommon', 30], ['rare', 8 + rareBoost]]);
    const pool = DRAFTABLE.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    seen.add(id);
    out.push(makeCard(id));
  }
  return out;
}

export const RARITY_LABEL = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', curse: 'Curse' };
export const TYPE_LABEL = { attack: 'Attack', skill: 'Skill', power: 'Power' };

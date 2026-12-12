// Relics (passive, kept for the whole run) and potions (one use, in combat).
// Hooks are read by id in combat.js / run.js, keeping this file pure data.

export const RELICS = {
  brass_key:    { name: 'Brass Key', icon: 'key', text: 'Start each combat with 8 Guard.' },
  spare_wick:   { name: 'Spare Wick', icon: 'wick', text: 'Draw 1 extra card on the first turn of each combat.' },
  gull_feather: { name: 'Gull Feather', icon: 'feather', text: 'Heal 2 HP after every combat.' },
  heavy_ledger: { name: 'Heavy Ledger', icon: 'ledger', text: 'Gain 25% more Brass from combats.' },
  salt_heart:   { name: 'Salt Heart', icon: 'heart', text: 'Max HP +12. Heal 12 now.' },
  storm_glass:  { name: 'Storm Glass', icon: 'glass', text: 'The first Attack each combat deals double damage.' },
  tar_boots:    { name: 'Tar Boots', icon: 'boot', text: 'Enemies start combat with 1 Dimmed.' },
  echo_bell:    { name: 'Echo Bell', icon: 'bell', text: 'Every 3rd card you play each turn costs 0 Flame.' },
  rot_garden:   { name: 'Rot Garden', icon: 'bloom', text: 'Enemies start combat with 3 Rot.' },
  iron_lung:    { name: 'Iron Lung', icon: 'lung', text: 'Gain 1 Flame on the first turn of each combat.' },
  mirror_locket:{ name: 'Mirror Locket', icon: 'mirror', text: 'Attackers take 2 damage.' },
  keeper_coat:  { name: "Keeper's Coat", icon: 'coat', text: 'Take 1 less damage from every hit.' },
  lucky_doubloon:{ name: 'Lucky Doubloon', icon: 'coin', text: 'Card rewards offer a 4th choice.' },
  deep_pockets: { name: 'Deep Pockets', icon: 'pocket', text: '+1 potion slot. Gain a random potion.' },
};

export const POTIONS = {
  ember_draught: { name: 'Ember Draught', icon: 'flask', hue: 25, text: 'Deal 12 damage to an enemy.', target: 'enemy', dmg: 12 },
  brine_tonic:   { name: 'Brine Tonic', icon: 'flask', hue: 200, text: 'Gain 12 Guard.', target: 'none', block: 12 },
  swift_oil:     { name: 'Swift Oil', icon: 'flask', hue: 160, text: 'Gain 2 Flame.', target: 'none', energy: 2 },
  clear_eyes:    { name: 'Clear-Eyes Drops', icon: 'flask', hue: 55, text: 'Draw 3 cards.', target: 'none', draw: 3 },
  rot_vial:      { name: 'Rot Vial', icon: 'flask', hue: 120, text: 'Apply 8 Rot to an enemy.', target: 'enemy', rot: 8 },
  heart_salve:   { name: 'Heart Salve', icon: 'flask', hue: 340, text: 'Heal 10 HP.', target: 'none', heal: 10 },
  stoke_tincture:{ name: 'Stoke Tincture', icon: 'flask', hue: 40, text: 'Gain 2 Stoke.', target: 'none', strength: 2 },
};

export const HEROES = {
  maren: {
    name: 'Maren, the Keeper', art: 'maren', hue: 38, maxHp: 78,
    title: 'Third keeper of the drowned light',
    blurb: 'Balanced and stubborn. Her lamp hits hard and her door holds.',
    relic: 'brass_key',
    deck: ['lamp_strike', 'lamp_strike', 'lamp_strike', 'lamp_strike', 'lamp_strike',
           'brace', 'brace', 'brace', 'brace', 'gaff_hook'],
  },
  ivo: {
    name: 'Ivo, the Wick-Thief', art: 'ivo', hue: 165, maxHp: 68,
    title: 'He steals light and sells it back to sailors',
    blurb: 'Fast, dirty, poisonous. Small cuts, deep rot, no fair fights.',
    relic: 'spare_wick',
    deck: ['wick_jab', 'wick_jab', 'wick_jab', 'wick_jab', 'brace', 'brace', 'brace',
           'oil_slick', 'oil_slick', 'salt_cut'],
  },
};

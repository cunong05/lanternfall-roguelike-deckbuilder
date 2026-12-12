// The climb itself: heroes, the map walk, rewards, the chandler's shop,
// dry landings, strange rooms and the sealed caches between fights.

import { G, hasRelic, logLine } from './state.js';
import { makeRng } from './rng.js';
import { makeCard, draftChoices, CARDS } from './cards.js';
import { RELICS, POTIONS, HEROES } from './items.js';
import { generateMap, nodeById, reachableFrom, FLOORS } from './mapgen.js';
import { startCombat } from './combat.js';
import { sfx } from './audio.js';

export function newRun(heroId, seed) {
  const hero = HEROES[heroId];
  G.seed = seed;
  G.rng = makeRng(seed);
  G.run = {
    heroId, hero, hp: hero.maxHp, maxHp: hero.maxHp, gold: 99,
    deck: hero.deck.map((id) => makeCard(id)),
    relics: [], potions: [], potionSlots: 2,
    map: generateMap(G.rng), currentNode: null, floor: 0,
    kills: 0, elites: 0, cardsDrafted: 0, startedAt: Date.now(),
  };
  gainRelic(hero.relic, true);
  G.log = [];
  logLine(`${hero.name} steps off the waterline. Seed ${seed}.`);
  G.screen = 'map';
}

export function gainRelic(id, silent = false) {
  const run = G.run;
  if (!id || run.relics.includes(id)) return false;
  run.relics.push(id);
  if (id === 'salt_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  if (id === 'deep_pockets') { run.potionSlots++; gainPotion(randomPotion()); }
  if (!silent) { logLine(`Relic gained: ${RELICS[id].name}.`); sfx.coin(); }
  return true;
}

export const randomPotion = () => G.rng.pick(Object.keys(POTIONS));
export function gainPotion(id) {
  if (G.run.potions.length >= G.run.potionSlots) return false;
  G.run.potions.push(id);
  return true;
}
const unownedRelics = () => Object.keys(RELICS).filter((id) => !G.run.relics.includes(id));
export const randomRelic = () => {
  const pool = unownedRelics();
  return pool.length ? G.rng.pick(pool) : null;
};

export function enterNode(nodeId) {
  const run = G.run;
  if (!reachableFrom(run.map, run.currentNode).includes(nodeId)) return;
  const node = nodeById(run.map, nodeId);
  if (run.currentNode != null) nodeById(run.map, run.currentNode).current = false;
  node.visited = true; node.current = true;
  run.currentNode = nodeId;
  run.floor = node.floor + 1;
  G.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { G.screen = 'rest'; }
  else if (node.type === 'treasure') { G.screen = 'treasure'; G.reward = { relic: randomRelic(), gold: G.rng.int(25, 45) }; }
  else if (node.type === 'event') openEvent();
}

export function combatVictory(kind) {
  const run = G.run, rng = G.rng;
  run.kills += G.combat.enemies.length;
  if (kind === 'elite') run.elites++;
  if (hasRelic('gull_feather')) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (kind === 'boss') { G.screen = 'victory'; sfx.win(); return; }
  let gold = kind === 'elite' ? rng.int(32, 48) : rng.int(12, 24);
  if (hasRelic('heavy_ledger')) gold = Math.round(gold * 1.25);
  G.reward = {
    kind, gold,
    cards: draftChoices(rng, hasRelic('lucky_doubloon') ? 4 : 3, kind === 'elite' ? 14 : 0),
    relic: kind === 'elite' ? randomRelic() : null,
    potion: rng.chance(0.4) ? randomPotion() : null,
    taken: {},
  };
  G.screen = 'reward';
  sfx.coin();
}

export function takeReward(what, index = 0) {
  const r = G.reward, run = G.run;
  if (!r || r.taken[what]) return;
  if (what === 'gold') { run.gold += r.gold; r.taken.gold = true; sfx.coin(); }
  if (what === 'card') {
    run.deck.push(r.cards[index]); run.cardsDrafted++;
    logLine(`Drafted ${CARDS[r.cards[index].id].name}. Deck: ${run.deck.length} cards.`);
    r.taken.card = true; sfx.card();
  }
  if (what === 'relic' && r.relic) { gainRelic(r.relic); r.taken.relic = true; }
  if (what === 'potion' && r.potion) {
    if (gainPotion(r.potion)) r.taken.potion = true;
    else G.message = 'Your potion belt is full.';
  }
}

export function leaveToMap() {
  G.reward = null; G.shop = null; G.event = null; G.message = '';
  G.screen = 'map';
}

// ---- shop ---------------------------------------------------------------
const cardPrice = (inst) => ({ common: 48, uncommon: 78, rare: 145 }[CARDS[inst.id].rarity] || 60) + G.rng.int(-6, 8);
function openShop() {
  const cards = draftChoices(G.rng, 5, 6).map((inst) => ({ inst, price: cardPrice(inst), sold: false }));
  G.shop = {
    cards,
    relic: randomRelic(), relicPrice: 165, relicSold: false,
    potions: [randomPotion(), randomPotion()].map((id) => ({ id, price: 52, sold: false })),
    removePrice: 75, removed: false,
  };
  G.screen = 'shop';
}
export function buyShop(what, index = 0) {
  const s = G.shop, run = G.run;
  const pay = (price) => {
    if (run.gold < price) { G.message = 'Not enough Brass.'; return false; }
    run.gold -= price; sfx.coin(); return true;
  };
  if (what === 'card' && !s.cards[index].sold && pay(s.cards[index].price)) {
    run.deck.push(s.cards[index].inst); run.cardsDrafted++; s.cards[index].sold = true;
  } else if (what === 'relic' && !s.relicSold && s.relic && pay(s.relicPrice)) {
    gainRelic(s.relic); s.relicSold = true;
  } else if (what === 'potion' && !s.potions[index].sold) {
    if (run.potions.length >= run.potionSlots) { G.message = 'Your potion belt is full.'; return; }
    if (pay(s.potions[index].price)) { gainPotion(s.potions[index].id); s.potions[index].sold = true; }
  }
}
export function removeCardAt(index, price) {
  const run = G.run;
  if (run.gold < price) { G.message = 'Not enough Brass.'; return false; }
  run.gold -= price;
  const [gone] = run.deck.splice(index, 1);
  logLine(`The chandler burns ${CARDS[gone.id].name}. Deck: ${run.deck.length} cards.`);
  return true;
}

// ---- rest ---------------------------------------------------------------
export const restHealAmount = () => Math.round(G.run.maxHp * 0.35);
export function restHeal() {
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + restHealAmount());
  logLine('You sleep dry for once. The lamp keeps watch.');
  leaveToMap();
}
export function restUpgrade(index) {
  const inst = G.run.deck[index];
  if (!inst || inst.up) return;
  inst.up = true;
  logLine(`Upgraded ${CARDS[inst.id].name} to ${CARDS[inst.id].name}+.`);
  sfx.card();
  leaveToMap();
}

// ---- events -------------------------------------------------------------
const EVENTS = [
  {
    id: 'logbook', title: 'The Previous Logbook',
    body: 'A logbook in your own handwriting, dated next week. The last entry is one word, underlined three times.',
    choices: [
      { label: 'Read it', hint: 'Gain a rare card. Take a curse.', apply() {
        G.run.deck.push(draftChoices(G.rng, 1, 90)[0]); G.run.deck.push(makeCard('soaked_pages'));
        return 'You learn something you will pay to forget.';
      } },
      { label: 'Burn it', hint: 'Heal 12 HP', apply() { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 12); return 'Warmth, and no answers. A fair trade.'; } },
    ],
  },
  {
    id: 'chandler_ghost', title: 'A Chandler, Possibly',
    body: 'A figure behind a counter that is not there offers to buy a memory. It pays in good brass.',
    choices: [
      { label: 'Sell a memory', hint: 'Lose 8 max HP, gain 120 Brass', apply() {
        G.run.maxHp -= 8; G.run.hp = Math.min(G.run.hp, G.run.maxHp); G.run.gold += 120;
        return 'You cannot recall what you sold. That was the point.';
      } },
      { label: 'Keep your past', hint: 'Nothing happens', apply: () => 'It shrugs with too many shoulders and is gone.' },
    ],
  },
  {
    id: 'dry_shrine', title: 'Shrine of the Dry Season',
    body: 'Candles that burn underwater. An offering bowl, empty for a century.',
    choices: [
      { label: 'Offer 40 Brass', hint: 'Gain a relic', when: () => G.run.gold >= 40, apply() {
        G.run.gold -= 40; const r = randomRelic(); if (r) gainRelic(r);
        return r ? `The flames lean toward you. ${RELICS[r].name} is yours.` : 'The flames lean toward you, approving.';
      } },
      { label: 'Pray instead', hint: 'Upgrade a random card', apply() {
        const pool = G.run.deck.filter((c) => !c.up);
        if (pool.length) G.rng.pick(pool).up = true;
        return 'Something in your pack feels sharper.';
      } },
    ],
  },
  {
    id: 'wager', title: 'The Gull\'s Wager',
    body: 'A gull the size of a rowboat sets three shells on the landing. "Double or drown," it says, clearly.',
    choices: [
      { label: 'Take the wager', hint: '50%: gain 90 Brass. Else lose 10 HP', apply() {
        if (G.rng.chance(0.5)) { G.run.gold += 90; return 'The pea was under the middle shell. The gull pays, furious.'; }
        G.run.hp -= 10; return 'The gull was never going to lose. It knew your name.';
      } },
      { label: 'Walk away', hint: 'Nothing happens', apply: () => 'The gull laughs like a hinge. You keep walking.' },
    ],
  },
  {
    id: 'flooded_vault', title: 'The Flooded Vault',
    body: 'Brass glints below black water. Something down there is breathing slowly.',
    choices: [
      { label: 'Dive for it', hint: 'Gain 70 Brass, take 9 damage', apply() {
        G.run.gold += 70; G.run.hp -= 9; return 'Worth it. Probably. Do not think about the breathing.';
      } },
      { label: 'Fish with a hook', hint: 'Gain a potion', apply() {
        const p = randomPotion(); gainPotion(p);
        return `You hook a ${POTIONS[p].name}. The breathing stops.`;
      } },
    ],
  },
  {
    id: 'mirror_room', title: 'The Mirror Landing',
    body: 'Your reflection is one floor above you, waving you up. It looks stronger. It looks rested.',
    choices: [
      { label: 'Trade places', hint: 'Heal to full, gain a curse', apply() {
        G.run.hp = G.run.maxHp; G.run.deck.push(makeCard('barnacle_curse'));
        return 'You feel wonderful. Something small is growing on your ankle.';
      } },
      { label: 'Smash the mirror', hint: 'Gain 2 Stoke permanently? No: gain a card', apply() {
        G.run.deck.push(draftChoices(G.rng, 1, 30)[0]);
        return 'Seven years of bad luck, and one good card.';
      } },
    ],
  },
];

function openEvent() {
  G.event = { ...G.rng.pick(EVENTS), resolved: null };
  G.screen = 'event';
}
export function chooseEvent(index) {
  const ev = G.event;
  if (!ev || ev.resolved) return;
  const choice = ev.choices[index];
  if (choice.when && !choice.when()) { G.message = 'You cannot afford that.'; return; }
  ev.resolved = choice.apply();
  if (G.run.hp <= 0) { G.run.hp = 0; G.screen = 'defeat'; sfx.lose(); }
}

export function openTreasure() {
  const r = G.reward;
  if (!r || r.taken) return;
  r.taken = true;
  G.run.gold += r.gold;
  if (r.relic) gainRelic(r.relic);
  sfx.coin();
}

export function runScore(won) {
  const run = G.run;
  return (won ? 1000 : 0) + run.floor * 40 + run.kills * 12 + run.elites * 90
    + run.relics.length * 35 + run.deck.length * 4 + Math.max(0, run.hp) * 2 + run.gold;
}
export { FLOORS };

// Boot, input and screen flow. Mouse clicks arrive through one delegated
// listener (data-act attributes); the keyboard mirrors every combat action.
// ?shot=combat|map|reward|boss&seed=N stages a deterministic mid-run scene
// so screenshots are real renders of this same code.

import { G, logLine } from './state.js';
import { render } from './render.js';
import { seedFromString } from './rng.js';
import { makeCard } from './cards.js';
import {
  newRun, enterNode, combatVictory, takeReward, leaveToMap, buyShop, removeCardAt,
  restHeal, restUpgrade, chooseEvent, openTreasure, gainRelic, gainPotion,
} from './run.js';
import {
  setCombatUi, startCombat, selectCard, targetEnemy, usePotion, endTurn,
} from './combat.js';
import { sfx, startDrone, stopDrone } from './audio.js';
import { spawnEnemy } from './enemies.js';

setCombatUi({
  render,
  onVictory: (kind) => setTimeout(() => { combatVictory(kind); render(); }, G.shot ? 0 : 650),
  onDefeat: () => setTimeout(() => { G.screen = 'defeat'; sfx.lose(); render(); }, G.shot ? 0 : 800),
});

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

const actions = {
  'to-hero': () => { G.screen = 'hero'; sfx.click(); },
  'reseed': () => { G.seed = Math.floor(Math.random() * 900000) + 1000; sfx.click(); },
  'hero': (id) => { newRun(id, G.seed); startDrone(); },
  'again': () => { G.run = null; G.combat = null; G.seed = Math.floor(Math.random() * 900000) + 1000; G.screen = 'hero'; },
  'node': (id) => { enterNode(Number(id)); },
  'card': (i) => selectCard(Number(i)),
  'target': (i) => targetEnemy(G.combat.enemies[Number(i)]),
  'potion': (i) => usePotion(Number(i)),
  'endturn': () => { endTurn(); },
  'reward': (what) => takeReward(what),
  'reward-card': (i) => takeReward('card', Number(i)),
  'leave': () => leaveToMap(),
  'buy-card': (i) => buyShop('card', Number(i)),
  'buy-relic': () => buyShop('relic'),
  'buy-potion': (i) => buyShop('potion', Number(i)),
  'shop-remove': () => {
    if (G.shop.removed) return;
    if (G.run.gold < G.shop.removePrice) { G.message = 'Not enough Brass.'; return; }
    G.overlay = 'remove';
  },
  'remove-card': (i) => {
    if (removeCardAt(Number(i), G.shop.removePrice)) { G.shop.removed = true; G.overlay = null; }
  },
  'rest-heal': () => restHeal(),
  'rest-upgrade-mode': () => { G.overlay = G.overlay === 'upgrade' ? null : 'upgrade'; },
  'rest-upgrade': (i) => { G.overlay = null; restUpgrade(Number(i)); },
  'event': (i) => chooseEvent(Number(i)),
  'treasure': () => openTreasure(),
  'deck': () => { G.overlay = 'deck'; },
  'pile': (which) => { G.overlay = which; },
  'help': () => { G.overlay = 'help'; },
  'close-overlay': () => { G.overlay = null; },
  'mute': () => {
    G.muted = !G.muted;
    if (G.muted) stopDrone(); else startDrone();
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  if (el.dataset.act === 'close-overlay' && ev.target !== el && !ev.target.closest('button')) return;
  fn(el.dataset.arg);
  render();
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'escape') {
    if (G.overlay) G.overlay = null;
    else if (G.combat) { G.combat.selected = null; G.combat.potionTarget = null; }
    render(); return;
  }
  if (key === 'm') { actions.mute(); render(); return; }
  if (key === 'h') { G.overlay = G.overlay === 'help' ? null : 'help'; render(); return; }
  if (G.overlay) return;
  if (key === 'd' && G.run) { G.overlay = 'deck'; render(); return; }
  if (G.screen === 'title' && (key === 'enter' || key === ' ')) { G.screen = 'hero'; render(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  if (key === ' ' || key === 'enter') { ev.preventDefault(); endTurn(); render(); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9) {
    if (G.combat.selected != null || G.combat.potionTarget != null) {
      const alive = G.combat.enemies.filter((e) => !e.dead);
      if (alive[n - 1]) targetEnemy(alive[n - 1]);
    } else selectCard(n - 1);
    render();
  }
});

// ---- screenshot staging: real state, reached through the game's own code --
function stageShot(shot, seed) {
  G.shot = shot;
  document.body.classList.add('shot');
  newRun('maren', seed);
  const run = G.run;
  // A believable mid-run: drafted cards, relics, potions, brass, some scars.
  for (const id of ['twin_tides', 'stoke_furnace', 'storm_lantern', 'caulk_seams',
    'rot_bloom', 'undertow', 'mirror_shard', 'read_tide']) run.deck.push(makeCard(id));
  run.deck.find((c) => c.id === 'lamp_strike').up = true;
  run.deck.find((c) => c.id === 'storm_lantern').up = true;
  for (const id of ['storm_glass', 'gull_feather', 'tar_boots']) gainRelic(id, true);
  gainPotion('ember_draught'); gainPotion('brine_tonic');
  run.gold = 214; run.hp = 57; run.floor = 6; run.kills = 11; run.elites = 1;
  // Walk the map to floor 6 so visited rooms and the path light up.
  let node = run.map.byFloor[0][0];
  for (let f = 0; f < 5; f++) {
    node.visited = true;
    node = run.map.nodes[node.next[0]];
  }
  node.visited = true; node.current = true;
  run.currentNode = node.id;

  if (shot === 'map') { G.screen = 'map'; return; }
  if (shot === 'reward') {
    run.floor = 6;
    G.reward = {
      kind: 'elite', gold: 44, taken: {},
      cards: [makeCard('lighthouse_beam'), makeCard('dredge_chain'), makeCard('keeper_oath')],
      relic: 'echo_bell', potion: 'rot_vial',
    };
    G.screen = 'reward'; return;
  }
  if (shot === 'boss') {
    run.floor = 15; run.hp = 48; run.gold = 96;
    for (const id of ['echo_bell', 'salt_heart', 'keeper_coat']) gainRelic(id, true);
    startCombat('boss');
    const c = G.combat;
    c.strength = 3; c.block = 11; c.lens = 1;
    c.enemies[0].hp = 132; c.enemies[0].vuln = 2; c.enemies[0].rot = 4;
    c.hand = [makeCard('lighthouse_beam'), makeCard('twin_tides', true), makeCard('brace', true),
      makeCard('stoke_furnace'), makeCard('gaff_hook'), makeCard('trim_wick')];
    c.energy = 3; c.maxEnergy = 3;
    logLine('The Fog Itself fills the lamp room.');
    return;
  }
  // Default: a three-enemy fight with attack, buff and debuff intents on show.
  run.floor = 9;
  startCombat('battle');
  const cc = G.combat;
  cc.enemies = ['eel_priest', 'lantern_crab', 'bell_wraith'].map((id) => spawnEnemy(G.rng, id, 9));
  cc.enemies[0].intent = { kind: 'buff', strength: 2, label: 'Conduct' };
  cc.enemies[1].intent = { kind: 'attack', dmg: 7, hits: 2, label: 'Double Snap' };
  cc.enemies[1].hp -= 13; cc.enemies[1].vuln = 2; cc.enemies[1].rot = 3;
  cc.enemies[2].intent = { kind: 'debuff', weak: 2, label: 'Deafening' };
  cc.enemies[2].weak = 1;
  cc.turn = 3;
  cc.strength = 2; cc.block = 8;
  cc.hand = [makeCard('storm_lantern', true), makeCard('lamp_strike', true), makeCard('caulk_seams'),
    makeCard('rot_bloom'), makeCard('twin_tides'), makeCard('deep_breath')];
  cc.energy = 3; cc.maxEnergy = 3;
  cc.discard = [makeCard('brace'), makeCard('brace'), makeCard('gaff_hook')];
  logLine('Turn 3 — read the intents, then spend your Flame.');
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
G.seed = params.get('seed') ? seedFromString(params.get('seed')) % 900000 + 1000
  : Math.floor(Math.random() * 900000) + 1000;
if (shot) stageShot(shot, G.seed);
fitStage();
render();

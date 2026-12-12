// Turn-based combat: draw a hand, spend Flame, read the intents, end the
// turn and take what is coming. All damage flows through hitEnemy/hitHero so
// Guard, Cracked, Dimmed, Stoke, thorns and relics apply exactly once.

import { G, hasRelic, logLine, floatText } from './state.js';
import { CARDS, cardDef, cardValues, cardName, makeCard } from './cards.js';
import { spawnEnemy, chooseIntent, encounterFor } from './enemies.js';
import { POTIONS } from './items.js';
import { sfx } from './audio.js';

let ui = { render() {} };
export const setCombatUi = (u) => { ui = u; };

export function startCombat(kind) {
  const run = G.run, rng = G.rng;
  const ids = encounterFor(rng, run.floor, kind);
  const enemies = ids.map((id) => spawnEnemy(rng, id, run.floor));
  G.combat = {
    kind, enemies, turn: 0, busy: false,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3, block: 0, strength: 0, vuln: 0, weak: 0,
    lens: 0, oath: 0, thorns: hasRelic('mirror_locket') ? 2 : 0,
    cardsPlayedThisTurn: 0, firstAttackDone: false, selected: null,
    potionTarget: null,
  };
  if (hasRelic('brass_key')) G.combat.block += 8;
  for (const e of enemies) {
    if (hasRelic('tar_boots')) e.weak += 1;
    if (hasRelic('rot_garden')) e.rot += 3;
  }
  G.screen = 'combat';
  logLine(kind === 'boss' ? 'The Fog Itself fills the lamp room.'
    : kind === 'elite' ? `An elite blocks the stair: ${enemies[0].name}.`
    : `Ambushed by ${enemies.map((e) => e.name).join(' and ')}.`);
  beginPlayerTurn(true);
}

const alive = () => G.combat.enemies.filter((e) => !e.dead);

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      logLine('The discard pile is shuffled back into the deck.');
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  if (c.oath) c.block += c.oath;
  c.maxEnergy = 3 + (c.bonusMaxEnergy || 0);
  c.energy = c.maxEnergy + (first && hasRelic('iron_lung') ? 1 : 0);
  c.cardsPlayedThisTurn = 0;
  c.selected = null; c.potionTarget = null;
  const draw = 5 + c.lens + (first && hasRelic('spare_wick') ? 1 : 0);
  drawCards(draw);
  for (const e of alive()) chooseIntent(G.rng, e, c.turn);
  ui.render();
}

export function cardCost(inst) {
  const c = G.combat;
  let cost = cardDef(inst).cost;
  if (hasRelic('echo_bell') && c && c.cardsPlayedThisTurn % 3 === 2) cost = 0;
  return cost;
}

export const canPlay = (inst) => G.combat && !G.combat.busy && cardCost(inst) <= G.combat.energy;

// Clicking / keying a card: targeted cards wait for an enemy pick when more
// than one enemy stands; everything else resolves immediately.
export function selectCard(index) {
  const c = G.combat;
  if (!c || c.busy) return;
  const inst = c.hand[index];
  if (!inst || !canPlay(inst)) { if (inst) floatText('hero', 'Not enough Flame', 'warn'); ui.render(); return; }
  if (cardDef(inst).target === 'enemy' && alive().length > 1) {
    c.selected = c.selected === index ? null : index;
    sfx.click(); ui.render(); return;
  }
  playCard(index, alive()[0]);
}

export function targetEnemy(enemy) {
  const c = G.combat;
  if (!c || c.busy || enemy.dead) return;
  if (c.potionTarget != null) { usePotion(c.potionTarget, enemy); return; }
  if (c.selected != null) playCard(c.selected, enemy);
}

function hitEnemy(enemy, raw, { ignoreBlock = false } = {}) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dealt = dmg - absorbed;
    if (absorbed) floatText(enemy, `⛨ ${absorbed}`, 'block');
  }
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  floatText(enemy, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'dmg' : 'block');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    logLine(`${enemy.name} comes apart like wet paper.`);
    sfx.death();
  }
  return dealt;
}

function hitHero(raw, attacker = null) {
  const c = G.combat, run = G.run;
  let dmg = raw;
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (hasRelic('keeper_coat') && dmg > 0) dmg = Math.max(0, dmg - 1);
  let dealt = dmg;
  if (c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed; dealt = dmg - absorbed;
    if (absorbed) floatText('hero', `⛨ ${absorbed}`, 'block');
  }
  run.hp -= dealt;
  if (dealt > 0) { floatText('hero', `-${dealt}`, 'hurt'); sfx.hurt(); }
  if (attacker && c.thorns > 0 && !attacker.dead) hitEnemy(attacker, c.thorns, { ignoreBlock: true });
  return dealt;
}

function applyCardEffects(inst, target) {
  const c = G.combat, run = G.run, d = cardDef(inst), v = cardValues(inst);
  const targets = d.target === 'all' ? alive() : target ? [target] : [];
  if (v.dmg) {
    let per = v.dmg + c.strength;
    if (c.weak > 0) per = Math.floor(per * 0.75);
    if (d.type === 'attack' && !c.firstAttackDone && hasRelic('storm_glass')) per *= 2;
    for (const t of targets) for (let h = 0; h < (v.hits || 1); h++) hitEnemy(t, per);
    sfx.hit();
  }
  if (v.dmgPerBlock) { for (const t of targets) hitEnemy(t, c.block * v.dmgPerBlock); sfx.hit(); }
  if (d.type === 'attack') c.firstAttackDone = true;
  if (v.block) { c.block += v.block; floatText('hero', `⛨ +${v.block}`, 'block'); sfx.block(); }
  if (v.blockPerRot) {
    const total = alive().reduce((s, e) => s + e.rot, 0) * v.blockPerRot;
    c.block += total; floatText('hero', `⛨ +${total}`, 'block');
  }
  for (const t of targets) {
    if (v.vuln) { t.vuln += v.vuln; floatText(t, `Cracked ${v.vuln}`, 'status'); }
    if (v.weak) { t.weak += v.weak; floatText(t, `Dimmed ${v.weak}`, 'status'); }
    if (v.rot) { t.rot += v.rot; floatText(t, `Rot ${v.rot}`, 'rot'); }
  }
  if (v.strength) { c.strength += v.strength; floatText('hero', `Stoke +${v.strength}`, 'status'); }
  if (v.lens) c.lens += v.lens;
  if (v.oath) c.oath += v.oath;
  if (v.maxEnergy) { c.bonusMaxEnergy = (c.bonusMaxEnergy || 0) + v.maxEnergy; c.energy += v.maxEnergy; }
  if (v.thorns) c.thorns += v.thorns;
  if (v.heal) { run.hp = Math.min(run.maxHp, run.hp + v.heal); floatText('hero', `+${v.heal} HP`, 'heal'); }
  if (v.energy) { c.energy += v.energy; floatText('hero', `Flame +${v.energy}`, 'energy'); }
  if (v.draw) drawCards(v.draw);
  if (v.selfDmg) hitHero(v.selfDmg);
}

function playCard(index, target) {
  const c = G.combat;
  const inst = c.hand[index];
  if (!inst) return;
  c.energy -= cardCost(inst);
  c.hand.splice(index, 1);
  c.selected = null;
  c.cardsPlayedThisTurn++;
  logLine(`You play ${cardName(inst)}.`);
  sfx.card();
  applyCardEffects(inst, target);
  const d = cardDef(inst);
  if (d.type === 'power' || d.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  ui.render();
  checkCombatEnd();
}

export function usePotion(index, target = null) {
  const c = G.combat, run = G.run;
  const id = run.potions[index];
  if (!id || !c || c.busy) return;
  const p = POTIONS[id];
  if (p.target === 'enemy' && alive().length > 1 && !target) {
    c.potionTarget = index; c.selected = null; ui.render(); return;
  }
  run.potions.splice(index, 1);
  c.potionTarget = null;
  logLine(`You drink the ${p.name}.`);
  sfx.potion();
  const t = target || alive()[0];
  if (p.dmg && t) hitEnemy(t, p.dmg);
  if (p.rot && t) { t.rot += p.rot; floatText(t, `Rot ${p.rot}`, 'rot'); }
  if (p.block) c.block += p.block;
  if (p.energy) c.energy += p.energy;
  if (p.draw) drawCards(p.draw);
  if (p.strength) c.strength += p.strength;
  if (p.heal) run.hp = Math.min(run.maxHp, run.hp + p.heal);
  ui.render();
  checkCombatEnd();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, G.shot ? 0 : ms));

export async function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.busy = true; c.selected = null; c.potionTarget = null;
  c.discard.push(...c.hand); c.hand = [];
  ui.render();
  await sleep(320);
  // Enemies act on their intents, one at a time so each hit can be read.
  for (const e of alive()) {
    if (G.run.hp <= 0) break;
    if (e.rot > 0) {
      hitEnemy(e, e.rot, { ignoreBlock: true });
      e.rot = Math.max(0, e.rot - 1);
      ui.render(); await sleep(380);
      if (e.dead) continue;
    }
    e.block = 0;
    const i = e.intent;
    logLine(`${e.name}: ${i.label}.`);
    if (i.kind === 'attack') {
      for (let h = 0; h < (i.hits || 1); h++) { hitHero(i.dmg + e.strength, e); ui.render(); await sleep(300); }
      sfx.hit();
    } else if (i.kind === 'defend') { e.block += i.block; floatText(e, `⛨ +${i.block}`, 'block'); }
    else if (i.kind === 'buff') { e.strength += i.strength; floatText(e, `Stoke +${i.strength}`, 'status'); }
    else if (i.kind === 'debuff') {
      if (i.weak) { c.weak += i.weak; floatText('hero', `Dimmed ${i.weak}`, 'status'); }
      if (i.vuln) { c.vuln += i.vuln; floatText('hero', `Cracked ${i.vuln}`, 'status'); }
    } else if (i.kind === 'curse') {
      c.discard.push(makeCard(G.rng.chance(0.5) ? 'soaked_pages' : 'barnacle_curse'));
      G.run.deck.push(makeCard('soaked_pages'));
      floatText('hero', 'A curse soaks into your deck', 'warn');
    } else if (i.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + i.amount); floatText(e, `+${i.amount}`, 'heal'); }
    else if (i.kind === 'summon' && alive().length < 3) {
      const s = spawnEnemy(G.rng, i.summon, G.run.floor);
      c.enemies.push(s); chooseIntent(G.rng, s, c.turn + 1);
      logLine(`${e.name} spawns a ${s.name}!`);
    } else if (i.kind === 'charge') { e.charged = true; floatText(e, 'Charging…', 'warn'); sfx.bell(); }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    ui.render();
    await sleep(420);
  }
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  c.busy = false;
  if (checkCombatEnd()) return;
  beginPlayerTurn();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c) return true;
  if (G.run.hp <= 0) { G.run.hp = 0; ui.onDefeat(); return true; }
  if (alive().length === 0) { ui.onVictory(c.kind); return true; }
  return false;
}

export const combatSummary = () => {
  const c = G.combat;
  return c ? { deck: c.drawPile.length, hand: c.hand.length, discard: c.discard.length } : null;
};
export { CARDS };

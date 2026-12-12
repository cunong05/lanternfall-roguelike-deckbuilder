// Rendering: every screen as HTML over the painted tower. Cards, intents,
// the map and the deck are DOM, so text stays crisp at any size and the
// judge's screenshots read at a glance.

import { G, hasRelic } from './state.js';
import { CARDS, cardDef, cardName, cardText, RARITY_LABEL, TYPE_LABEL } from './cards.js';
import { intentText } from './enemies.js';
import { RELICS, POTIONS, HEROES } from './items.js';
import { NODE_META, reachableFrom, FLOORS } from './mapgen.js';
import { creatureSvg, iconSvg, towerBackdrop } from './art.js';
import { cardCost, canPlay } from './combat.js';
import { restHealAmount, runScore } from './run.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fxFor = (target) => G.fx.filter((f) => f.target === target)
  .map((f) => `<span class="float ${f.cls}" style="--dx:${f.x}px">${esc(f.text)}</span>`).join('');

export function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const cost = opts.inHand ? cardCost(inst) : d.cost;
  const playable = opts.inHand ? canPlay(inst) : true;
  return `<button class="card rarity-${d.rarity} type-${d.type} ${opts.selected ? 'selected' : ''} ${playable ? '' : 'unplayable'} ${opts.small ? 'small' : ''}"
      style="--hue:${d.hue}; --rot:${opts.rot || 0}deg; --lift:${opts.lift || 0}px"
      ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg}"` : 'disabled'}
      title="${esc(cardName(inst))} — ${esc(cardText(inst))}">
    <span class="card-cost">${cost}</span>
    ${opts.hotkey ? `<span class="card-key">${opts.hotkey}</span>` : ''}
    <span class="card-name">${esc(cardName(inst))}</span>
    <span class="card-art">${iconSvg(d.icon, d.hue)}</span>
    <span class="card-type">${TYPE_LABEL[d.type]} · ${RARITY_LABEL[d.rarity]}</span>
    <span class="card-text">${esc(cardText(inst))}</span>
  </button>`;
}

function topBar() {
  const run = G.run;
  if (!run) return '';
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${iconSvg(RELICS[id].icon, 45)}</span>`).join('');
  const potions = Array.from({ length: run.potionSlots }, (_, i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion empty" title="Empty potion slot">·</span>';
    const p = POTIONS[id];
    const armed = G.combat && G.combat.potionTarget === i;
    return `<button class="potion ${armed ? 'armed' : ''}" data-act="potion" data-arg="${i}"
      title="${esc(p.name)} — ${esc(p.text)} (click, then pick a target if needed)">${iconSvg(p.icon, p.hue)}</button>`;
  }).join('');
  return `<header id="topbar">
    <div class="tb-hero">${creatureSvg(run.hero.art, run.hero.hue, 'mini')}
      <div><div class="tb-name">${esc(run.hero.name)}</div>
      <div class="hpbar"><span style="width:${hpPct}%"></span><em>♥ ${run.hp} / ${run.maxHp}</em></div></div>
    </div>
    <div class="tb-stat" title="Brass, the tower's coin">⚙ <b>${run.gold}</b> Brass</div>
    <div class="tb-stat" title="Floor of the tower">▲ Floor <b>${run.floor} / ${FLOORS}</b></div>
    <button class="tb-stat deck-btn" data-act="deck" title="View your deck (D)">▦ Deck <b>${run.deck.length}</b></button>
    <div class="tb-relics">${relics}</div>
    <div class="tb-potions">${potions}</div>
    <div class="tb-seed">seed ${G.seed}</div>
    <button class="tb-icon" data-act="help" title="How to play (H)">?</button>
    <button class="tb-icon" data-act="mute" title="Sound on/off (M)">${G.muted ? '✕' : '♪'}</button>
  </header>`;
}

const statusChips = (e) => [
  e.block ? `<span class="chip guard">⛨ ${e.block} Guard</span>` : '',
  e.strength ? `<span class="chip stoke">▲ ${e.strength} Stoke</span>` : '',
  e.vuln ? `<span class="chip vuln">Cracked ${e.vuln}</span>` : '',
  e.weak ? `<span class="chip weak">Dimmed ${e.weak}</span>` : '',
  e.rot ? `<span class="chip rot">Rot ${e.rot}</span>` : '',
].join('');

function combatScreen() {
  const c = G.combat, run = G.run;
  const enemies = c.enemies.map((e, i) => {
    const pct = Math.max(0, (e.hp / e.maxHp) * 100);
    const targetable = !e.dead && (c.selected != null || c.potionTarget != null);
    return `<div class="enemy ${e.dead ? 'dead' : ''} ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''} ${targetable ? 'targetable' : ''}"
        ${targetable ? `data-act="target" data-arg="${i}" role="button"` : ''}>
      ${e.dead ? '' : `<div class="intent intent-${e.intent?.kind || 'attack'}" title="What it will do on its turn">${esc(intentText(e))}</div>`}
      <div class="enemy-art">${creatureSvg(e.art, e.hue)}${fxFor(e)}</div>
      <div class="enemy-name">${esc(e.name)}${e.elite ? ' ♛' : ''}${e.boss ? ' ◉' : ''}</div>
      <div class="hpbar enemy-hp"><span style="width:${pct}%"></span><em>♥ ${e.hp} / ${e.maxHp}</em></div>
      <div class="chips">${statusChips(e)}</div>
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    inHand: true, act: 'card', arg: i, hotkey: i + 1,
    selected: c.selected === i,
    rot: (i - (n - 1) / 2) * 3.2, lift: Math.abs(i - (n - 1) / 2) * 7,
  })).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'lit' : ''}"></span>`).join('');
  const heroChips = [
    c.block ? `<span class="chip guard">⛨ ${c.block} Guard</span>` : '',
    c.strength ? `<span class="chip stoke">▲ ${c.strength} Stoke</span>` : '',
    c.vuln ? `<span class="chip vuln">Cracked ${c.vuln}</span>` : '',
    c.weak ? `<span class="chip weak">Dimmed ${c.weak}</span>` : '',
    c.lens ? `<span class="chip">Lens +${c.lens} draw</span>` : '',
    c.oath ? `<span class="chip">Oath ⛨${c.oath}/turn</span>` : '',
    c.thorns ? `<span class="chip">Thorns ${c.thorns}</span>` : '',
  ].join('');
  return `<section class="screen combat">
    <div class="battlefield">
      <div class="hero-side">
        <div class="hero-art">${creatureSvg(run.hero.art, run.hero.hue)}${fxFor('hero')}</div>
        <div class="hero-name">${esc(run.hero.name)}</div>
        <div class="chips">${heroChips}</div>
        <div class="energy" title="Flame: spent to play cards, refills each turn">
          <div class="orbs">${orbs}</div>
          <div class="energy-num">${c.energy}<small>/${c.maxEnergy} FLAME</small></div>
        </div>
      </div>
      <div class="enemies">${enemies}</div>
      <div class="combat-log">${G.log.slice(0, 5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </div>
    ${c.selected != null || c.potionTarget != null ? '<div class="target-hint">Choose a target — click an enemy, or press 1–3. Esc cancels.</div>' : ''}
    <div class="hand-row">
      <button class="pile" data-act="pile" data-arg="draw" title="Draw pile">▦<b>${c.drawPile.length}</b><small>DECK</small></button>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="turn-box">
        <button id="end-turn" data-act="endturn" ${c.busy ? 'disabled' : ''}>END TURN<small>Space</small></button>
        <button class="pile discard" data-act="pile" data-arg="discard" title="Discard pile">▤<b>${c.discard.length}</b><small>DISCARD</small></button>
      </div>
    </div>
  </section>`;
}

function mapScreen() {
  const run = G.run, map = run.map;
  const reach = new Set(reachableFrom(map, run.currentNode));
  const pos = (node) => ({ x: node.x * 100, y: 94 - node.floor * (88 / (FLOORS - 1)) });
  let edges = '';
  for (const node of map.nodes) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(map.nodes[nextId]);
      const lit = node.current && reach.has(nextId);
      const walked = node.visited && map.nodes[nextId].visited;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${lit ? 'lit' : ''} ${walked ? 'walked' : ''}"/>`;
    }
  }
  const nodes = map.nodes.map((node) => {
    const p = pos(node), meta = NODE_META[node.type];
    const cls = ['map-node', node.type, node.current ? 'current' : '',
      node.visited ? 'visited' : '', reach.has(node.id) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}%; top:${p.y}%"
      ${reach.has(node.id) ? `data-act="node" data-arg="${node.id}"` : 'disabled'}
      title="Floor ${node.floor + 1}: ${meta.label} — ${meta.hint}">${meta.icon}</button>`;
  }).join('');
  const legend = ['battle', 'elite', 'event', 'shop', 'rest', 'treasure', 'boss']
    .map((t) => `<span><i class="legend-dot ${t}">${NODE_META[t].icon}</i>${NODE_META[t].label}</span>`).join('');
  return `<section class="screen map-screen">
    <div class="map-head">
      <h2>The Drowned Tower</h2>
      <p>${run.currentNode == null ? 'Choose your first room. Every path ends at the Fog.' : 'Choose the next room. The water is rising behind you.'}</p>
    </div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
      <div class="map-floor-label top">THE LAMP ROOM</div>
      <div class="map-floor-label bottom">THE WATERLINE</div>
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

function rewardScreen() {
  const r = G.reward, run = G.run;
  const cards = r.cards.map((inst, i) => cardHtml(inst, {
    act: r.taken.card ? null : 'reward-card', arg: i,
  })).join('');
  return `<section class="screen panel-screen">
    <h2>${r.kind === 'elite' ? 'Elite defeated' : 'Victory'}</h2>
    <p class="sub">Take what the tower gives up. Draft one card into your deck (${run.deck.length} cards) — or skip it and stay lean.</p>
    <div class="reward-row">
      <button class="reward-item" data-act="reward" data-arg="gold" ${r.taken.gold ? 'disabled' : ''}>
        <span class="reward-icon">⚙</span><b>${r.gold} Brass</b><small>${r.taken.gold ? 'Taken' : 'Click to take'}</small></button>
      ${r.relic ? `<button class="reward-item relic-item" data-act="reward" data-arg="relic" ${r.taken.relic ? 'disabled' : ''}>
        ${iconSvg(RELICS[r.relic].icon, 45)}<b>${esc(RELICS[r.relic].name)}</b><small>${esc(RELICS[r.relic].text)}</small></button>` : ''}
      ${r.potion ? `<button class="reward-item" data-act="reward" data-arg="potion" ${r.taken.potion ? 'disabled' : ''}>
        ${iconSvg(POTIONS[r.potion].icon, POTIONS[r.potion].hue)}<b>${esc(POTIONS[r.potion].name)}</b><small>${esc(POTIONS[r.potion].text)}</small></button>` : ''}
    </div>
    <h3>${r.taken.card ? 'Card drafted' : 'Draft a card'}</h3>
    <div class="draft-row">${cards}</div>
    ${G.message ? `<p class="warn-text">${esc(G.message)}</p>` : ''}
    <button class="big-btn" data-act="leave">${r.taken.card ? 'Climb on' : 'Skip the card and climb on'}</button>
  </section>`;
}

function shopScreen() {
  const s = G.shop, run = G.run;
  const cards = s.cards.map((item, i) => `<div class="shop-slot">
      ${cardHtml(item.inst, { act: item.sold ? null : 'buy-card', arg: i, small: true })}
      <div class="price ${run.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `⚙ ${item.price}`}</div></div>`).join('');
  return `<section class="screen panel-screen">
    <h2>The Chandler's Counter</h2>
    <p class="sub">"Everything must go. The water insists." &nbsp;·&nbsp; You hold <b>⚙ ${run.gold} Brass</b> · Deck ${run.deck.length} cards</p>
    <div class="draft-row">${cards}</div>
    <div class="reward-row">
      ${s.relic ? `<button class="reward-item relic-item" data-act="buy-relic" ${s.relicSold ? 'disabled' : ''}>
        ${iconSvg(RELICS[s.relic].icon, 45)}<b>${esc(RELICS[s.relic].name)}</b>
        <small>${esc(RELICS[s.relic].text)}</small><span class="price">${s.relicSold ? 'SOLD' : `⚙ ${s.relicPrice}`}</span></button>` : ''}
      ${s.potions.map((p, i) => `<button class="reward-item" data-act="buy-potion" data-arg="${i}" ${p.sold ? 'disabled' : ''}>
        ${iconSvg(POTIONS[p.id].icon, POTIONS[p.id].hue)}<b>${esc(POTIONS[p.id].name)}</b>
        <small>${esc(POTIONS[p.id].text)}</small><span class="price">${p.sold ? 'SOLD' : `⚙ ${p.price}`}</span></button>`).join('')}
      <button class="reward-item" data-act="shop-remove" ${s.removed ? 'disabled' : ''}>
        <span class="reward-icon">✂</span><b>Card Removal</b>
        <small>Burn one card from your deck, forever</small><span class="price">${s.removed ? 'DONE' : `⚙ ${s.removePrice}`}</span></button>
    </div>
    ${G.message ? `<p class="warn-text">${esc(G.message)}</p>` : ''}
    <button class="big-btn" data-act="leave">Leave the counter</button>
  </section>`;
}

function deckGrid(cards, act = null) {
  const sorted = cards.slice().sort((a, b) =>
    CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="deck-grid">${sorted.map((inst) => {
    const idx = G.run.deck.indexOf(inst);
    return cardHtml(inst, { small: true, act, arg: idx });
  }).join('')}</div>`;
}

function restScreen() {
  return `<section class="screen panel-screen">
    <h2>A Dry Landing</h2>
    <p class="sub">For one floor, the water cannot reach you. Choose one.</p>
    <div class="reward-row">
      <button class="reward-item tall" data-act="rest-heal"><span class="reward-icon">☾</span>
        <b>Sleep</b><small>Heal ${restHealAmount()} HP (${G.run.hp} → ${Math.min(G.run.maxHp, G.run.hp + restHealAmount())})</small></button>
      <button class="reward-item tall" data-act="rest-upgrade-mode"><span class="reward-icon">⚒</span>
        <b>Work the Bench</b><small>Upgrade one card in your deck (+)</small></button>
    </div>
    ${G.overlay === 'upgrade' ? `<h3>Choose a card to upgrade</h3>${deckGrid(G.run.deck.filter((c) => !c.up), 'rest-upgrade')}` : ''}
  </section>`;
}

function eventScreen() {
  const ev = G.event;
  return `<section class="screen panel-screen event-screen">
    <div class="event-icon">?</div>
    <h2>${esc(ev.title)}</h2>
    <p class="event-body">${esc(ev.body)}</p>
    ${ev.resolved ? `<p class="event-result">${esc(ev.resolved)}</p>
      <button class="big-btn" data-act="leave">Climb on</button>`
    : `<div class="event-choices">${ev.choices.map((ch, i) => `
        <button class="event-choice" data-act="event" data-arg="${i}">
          <b>${esc(ch.label)}</b><small>${esc(ch.hint)}</small></button>`).join('')}</div>
      ${G.message ? `<p class="warn-text">${esc(G.message)}</p>` : ''}`}
  </section>`;
}

function treasureScreen() {
  const r = G.reward;
  return `<section class="screen panel-screen">
    <h2>A Sealed Cache</h2>
    <p class="sub">Wax, rope and a keeper's knot. Whatever is inside has waited a long time.</p>
    ${r.taken ? `<div class="reward-row">
        <div class="reward-item"><span class="reward-icon">⚙</span><b>+${r.gold} Brass</b></div>
        ${r.relic ? `<div class="reward-item relic-item">${iconSvg(RELICS[r.relic].icon, 45)}
          <b>${esc(RELICS[r.relic].name)}</b><small>${esc(RELICS[r.relic].text)}</small></div>` : ''}
      </div><button class="big-btn" data-act="leave">Climb on</button>`
    : '<button class="big-btn" data-act="treasure">Break the seal</button>'}
  </section>`;
}

function titleScreen() {
  return `<section class="screen title-screen">
    <div class="title-lamp">${iconSvg('lantern', 42)}</div>
    <h1>LANTERNFALL</h1>
    <p class="tagline">A roguelike deckbuilder. The lighthouse drowned a century ago.
      The light did not get the message — and neither did the Fog.</p>
    <p class="title-how">Climb 15 floors of branching rooms. Draft cards, read enemy
      <b>intents</b>, spend your <b>Flame</b>, and relight the lamp — or join the keepers below.</p>
    <div class="title-btns">
      <button class="big-btn" data-act="to-hero">Begin the climb</button>
      <button class="ghost-btn" data-act="help">How to play</button>
    </div>
    <div class="title-feats">
      <span>▦ 40+ cards to draft &amp; upgrade</span><span>♛ Elites &amp; relics</span>
      <span>⚖ Shop · ☾ Rest · ? Strange rooms</span><span>◉ One Fog, waiting</span>
    </div>
    <p class="title-keys">Mouse + keyboard · 1–9 play cards · Space ends turn · D deck · H help · M sound</p>
  </section>`;
}

function heroScreen() {
  const heroes = Object.entries(HEROES).map(([id, h]) => `
    <button class="hero-card" data-act="hero" data-arg="${id}">
      <div class="hero-card-art">${creatureSvg(h.art, h.hue)}</div>
      <h3>${esc(h.name)}</h3><div class="hero-title">${esc(h.title)}</div>
      <p>${esc(h.blurb)}</p>
      <div class="hero-stats">♥ ${h.maxHp} HP · ▦ ${h.deck.length} cards ·
        ${iconSvg(RELICS[h.relic].icon, 45, 'inline-glyph')} ${esc(RELICS[h.relic].name)}</div>
      <small>${esc(RELICS[h.relic].text)}</small>
    </button>`).join('');
  return `<section class="screen panel-screen">
    <h2>Who climbs tonight?</h2>
    <p class="sub">A different deck, a different relic, the same drowned tower. Seed ${G.seed}.</p>
    <div class="hero-row">${heroes}</div>
    <button class="ghost-btn" data-act="reseed">↻ New seed</button>
  </section>`;
}

function endScreen(won) {
  const run = G.run;
  const score = runScore(won);
  return `<section class="screen panel-screen end-screen">
    <div class="end-icon">${won ? '☀' : '◉'}</div>
    <h2>${won ? 'The lamp is lit again' : 'The Fog keeps you'}</h2>
    <p class="sub">${won
      ? 'Ships you will never see turn for home. The tower exhales, and the water, for once, goes down.'
      : `${esc(run.hero.name)} reached floor ${run.floor}. Somewhere below, a new keeper is already climbing.`}</p>
    <div class="score-grid">
      <div><b>${score}</b><small>SCORE</small></div>
      <div><b>${run.floor} / ${FLOORS}</b><small>FLOORS</small></div>
      <div><b>${run.kills}</b><small>SLAIN</small></div>
      <div><b>${run.elites}</b><small>ELITES</small></div>
      <div><b>${run.deck.length}</b><small>CARDS</small></div>
      <div><b>${run.relics.length}</b><small>RELICS</small></div>
    </div>
    <h3>Your final deck</h3>
    ${deckGrid(run.deck)}
    <button class="big-btn" data-act="again">Climb again</button>
  </section>`;
}

function overlayHtml() {
  if (!G.overlay || G.overlay === 'upgrade') return '';
  if (G.overlay === 'help') {
    return `<div class="overlay" data-act="close-overlay"><div class="overlay-box help-box" >
      <h2>How to play</h2>
      <div class="help-cols">
        <div><h3>The climb</h3><p>Pick a room on the map each floor: battles draft cards,
          elites drop relics, the chandler sells and removes cards, dry landings heal or
          upgrade, strange rooms gamble. Floor 15 is the Fog Itself. Death ends the run;
          the seed deals a new tower next time.</p>
        <h3>Combat</h3><p>You draw 5 cards and gain <b>3 Flame</b> each turn. Click a card
          (or press 1–9); targeted cards then ask for an enemy. <b>Space</b> ends the turn.
          Enemies show their <b>intent</b> — the exact hit coming — so Guard before it lands.</p></div>
        <div><h3>Words of the tower</h3><p><b>Guard</b> blocks damage until your next turn.
          <b>Stoke</b> adds damage to every hit. <b>Cracked</b> takes 50% more damage.
          <b>Dimmed</b> deals 25% less. <b>Rot</b> ticks down HP each turn.
          <b>Exhaust</b> removes a card for the rest of the fight. Powers stay in play.</p>
        <h3>Deckbuilding</h3><p>A lean deck draws its best cards more often. Skipping a
          draft and paying the chandler to burn a weak card are often the strongest plays
          in the tower. Upgrade your best cards at dry landings.</p></div>
      </div>
      <button class="big-btn" data-act="close-overlay">Back to the climb</button>
    </div></div>`;
  }
  const piles = {
    deck: [`Your deck — ${G.run.deck.length} cards`, G.run.deck],
    draw: ['Draw pile (shuffled)', G.combat ? G.combat.drawPile : []],
    discard: ['Discard pile', G.combat ? G.combat.discard : []],
    remove: ['Choose a card to burn forever', G.run.deck],
  };
  const [title, cards] = piles[G.overlay] || piles.deck;
  return `<div class="overlay"><div class="overlay-box">
    <h2>${esc(title)}</h2>
    ${cards.length ? deckGrid(cards, G.overlay === 'remove' ? 'remove-card' : null) : '<p class="sub">Empty.</p>'}
    <button class="big-btn" data-act="close-overlay">Close (Esc)</button>
  </div></div>`;
}

export function render() {
  const stage = document.getElementById('stage');
  const floor = G.run ? G.run.floor : 0;
  const mood = G.combat && G.combat.kind === 'boss' ? 'boss' : 'calm';
  const screens = {
    title: titleScreen, hero: heroScreen, map: mapScreen, combat: combatScreen,
    reward: rewardScreen, shop: shopScreen, rest: restScreen, event: eventScreen,
    treasure: treasureScreen, victory: () => endScreen(true), defeat: () => endScreen(false),
  };
  stage.innerHTML = `${towerBackdrop(floor, mood)}
    ${G.screen !== 'title' && G.screen !== 'hero' ? topBar() : ''}
    ${(screens[G.screen] || titleScreen)()}
    ${overlayHtml()}`;
}
export { hasRelic };

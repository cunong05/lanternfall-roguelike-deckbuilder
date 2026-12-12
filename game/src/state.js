// One mutable game state, shared by every module. Screens: title, hero,
// map, combat, reward, shop, rest, event, treasure, victory, defeat.
// Overlays (deck viewer, help) float above the current screen.

export const G = {
  screen: 'title',
  overlay: null,          // 'deck' | 'draw' | 'discard' | 'help' | null
  seed: 1,
  rng: null,
  run: null,              // the current climb
  combat: null,           // active fight, when screen === 'combat'
  reward: null,           // pending draft after a fight
  shop: null,
  event: null,
  message: '',
  log: [],
  fx: [],                 // floating combat text
  muted: false,
  shot: null,             // screenshot staging mode (?shot=...), else null
};

export const hasRelic = (id) => !!G.run && G.run.relics.includes(id);

export function logLine(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 30);
}

export function floatText(target, text, cls = '') {
  const id = Math.random().toString(36).slice(2);
  G.fx.push({ id, target, text, cls, x: (Math.random() - 0.5) * 46 });
  setTimeout(() => { G.fx = G.fx.filter((f) => f.id !== id); }, 1150);
}

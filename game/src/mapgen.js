// The tower as a branching map of rooms: 15 floors, paths that split and
// rejoin, and the Fog waiting at the top. Room kinds are placed by floor
// rules so every run has rests before the boss and elites worth fearing.

export const FLOORS = 15;
export const NODE_META = {
  battle:   { icon: '⚔', label: 'Battle', hint: 'Fight for Brass and a card draft' },
  elite:    { icon: '♛', label: 'Elite', hint: 'A hard fight. Drops a relic' },
  event:    { icon: '?', label: 'Strange Room', hint: 'Something happened here' },
  shop:     { icon: '⚖', label: 'Chandler', hint: 'Buy cards, relics, potions; remove a card' },
  rest:     { icon: '☾', label: 'Dry Landing', hint: 'Heal, or upgrade a card' },
  treasure: { icon: '✦', label: 'Sealed Cache', hint: 'A relic, if you can open it' },
  boss:     { icon: '◉', label: 'The Fog Itself', hint: 'End the run, one way or the other' },
  start:    { icon: '⚓', label: 'The Waterline', hint: 'Where the climb begins' },
};

export function generateMap(rng) {
  const nodes = [];
  const byFloor = [];
  let id = 0;
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === FLOORS - 1 ? 1 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      const node = {
        id: id++, floor, col, width,
        x: width === 1 ? 0.5 : 0.5 + (col - (width - 1) / 2) * 0.235 + (rng.next() - 0.5) * 0.04,
        type: 'battle', next: [], visited: false, current: false,
      };
      row.push(node); nodes.push(node);
    }
    byFloor.push(row);
  }
  // Edges: every node reaches 1-2 rooms above; every room above is reachable.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const row = byFloor[floor], above = byFloor[floor + 1];
    for (const node of row) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    for (const up of above) {
      if (!row.some((n) => n.next.includes(up.id))) {
        const nearest = row.slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  // Room kinds by floor.
  for (const node of nodes) {
    const f = node.floor;
    if (f === FLOORS - 1) node.type = 'boss';
    else if (f === 0) node.type = 'battle';
    else if (f === FLOORS - 2) node.type = 'rest';
    else if (f === 7) node.type = rng.chance(0.6) ? 'treasure' : 'event';
    else {
      node.type = rng.weighted([
        ['battle', 46], ['event', 16], ['elite', f >= 4 ? 12 : 0],
        ['shop', 10], ['rest', f >= 5 ? 12 : 4], ['treasure', 4],
      ]);
    }
  }
  // Guarantee at least one shop and one rest in the middle floors.
  const mid = nodes.filter((n) => n.floor >= 4 && n.floor <= 11);
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid).type = 'shop';
  if (!mid.some((n) => n.type === 'rest')) rng.pick(mid).type = 'rest';
  return { nodes, byFloor };
}

export const nodeById = (map, id) => map.nodes[id];
export function reachableFrom(map, currentId) {
  if (currentId == null) return map.byFloor[0].map((n) => n.id);
  return nodeById(map, currentId).next;
}

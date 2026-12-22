/**
 * A small custom 2D load solver for the wagon.
 * The bed is a rigid plank. Cargo are boxes with mass.
 * The plank leans with the center of mass plus each bump in the trail.
 * Boxes slide when the lean beats friction, fall off past the edge,
 * and the whole load tips if the lean passes the axle.
 * Kept in its own module so the hub does not download it.
 */

export const BED_W = 240;
export const BED_CENTER = BED_W / 2;

export const CARGO = {
  eggs: { id: 'eggs', mass: 1, w: 56, h: 40 },
  milk: { id: 'milk', mass: 4, w: 44, h: 64 },
  pecans: { id: 'pecans', mass: 2, w: 52, h: 48 },
  greens: { id: 'greens', mass: 1.5, w: 54, h: 42 },
  honey: { id: 'honey', mass: 2, w: 44, h: 50 },
  pumpkins: { id: 'pumpkins', mass: 4, w: 58, h: 56 },
};

/** A short bumpy trail. Both directions, so a heavy side meets a matching bump. */
export const TRAIL = [
  { bump: 0.02, steps: 6 },
  { bump: -0.1, steps: 14 },
  { bump: 0.03, steps: 8 },
  { bump: 0.11, steps: 14 },
  { bump: -0.04, steps: 8 },
  { bump: 0, steps: 8 },
];

const G = 9.8;
const MU = 0.18;
const LEAN_K = 0.0042;
const TIP = 0.22;
const DT = 1 / 20;
const SCALE = 70;
const DAMP = 0.9;

function place(id, center) {
  return { id, x: center - CARGO[id].w / 2 };
}

/** Three big places on the bed. The heavy can belongs in the middle. */
export const ZONES = { left: 40, middle: 120, right: 190 };

export function layoutFromZones(assignment) {
  return Object.entries(assignment).map(([id, zone]) => place(id, ZONES[zone]));
}

/** Heavy milk can near the middle, eggs and pecans balancing it. */
export function balancedLayout() {
  return layoutFromZones({ eggs: 'left', milk: 'middle', pecans: 'right' });
}

/** The heaviest load of a trip in the middle, the lightest on the left. */
export function balancedFor(cargo) {
  const byMass = [...cargo].sort((a, b) => CARGO[a].mass - CARGO[b].mass);
  const [light, middle, heavy] = byMass;
  return layoutFromZones({ [light]: 'left', [heavy]: 'middle', [middle]: 'right' });
}

/** The heaviest load on the left edge: this one tips on the trail. */
export function heavySideFor(cargo) {
  const byMass = [...cargo].sort((a, b) => CARGO[b].mass - CARGO[a].mass);
  const [heavy, middle, light] = byMass;
  return layoutFromZones({ [heavy]: 'left', [light]: 'middle', [middle]: 'right' });
}

/** Everything piled on the left. The trail tips this load. */
export function lopsidedLayout() {
  return [place('eggs', 30), place('milk', 78), place('pecans', 130)];
}

export function centerOfMass(items) {
  let mass = 0;
  let moment = 0;
  for (const item of items) {
    if (item.aboard === false) continue;
    const center = item.x + item.w / 2;
    mass += item.mass;
    moment += item.mass * center;
  }
  if (!mass) return BED_CENTER;
  return moment / mass;
}

/** Lean from the load alone, before the trail bumps it. Useful as a bubble level. */
export function previewLean(placements) {
  const items = boxes(placements);
  return (centerOfMass(items) - BED_CENTER) * LEAN_K;
}

function boxes(placements) {
  return placements.map((placement) => {
    const spec = CARGO[placement.id];
    if (!spec) throw new Error(`Unknown cargo: ${placement.id}`);
    return {
      id: placement.id,
      x: placement.x,
      w: spec.w,
      h: spec.h,
      mass: spec.mass,
      vx: 0,
      y: 0,
      aboard: true,
    };
  });
}

/** Push overlapping boxes apart. Boxes whose center has left the bed are left alone. */
export function settle(items) {
  const next = items.map((item) => ({ ...item }));
  for (let pass = 0; pass < 8; pass += 1) {
    const row = next.filter((item) => item.aboard).sort((a, b) => a.x - b.x);
    for (let i = 0; i < row.length - 1; i += 1) {
      const a = row[i];
      const b = row[i + 1];
      const overlap = a.x + a.w - b.x;
      if (overlap > 0) {
        const push = overlap / 2 + 0.25;
        a.x -= push;
        b.x += push;
      }
    }
  }
  return next;
}

function snapshot(items, lean) {
  return {
    lean,
    items: items.map((item) => ({
      id: item.id,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
      aboard: item.aboard,
    })),
  };
}

/**
 * Run the trail. `stable` means every box is still aboard and the axle never passed its limit.
 * The same placement always returns the same frames.
 */
export function simulate(placements, trail = TRAIL) {
  let items = settle(boxes(placements));
  const frames = [];
  let tipped = false;
  let maxLean = 0;

  const remember = (lean) => {
    maxLean = Math.max(maxLean, Math.abs(lean));
    frames.push(snapshot(items, lean));
  };

  for (const segment of trail) {
    for (let step = 0; step < segment.steps; step += 1) {
      if (items.some((item) => !item.aboard)) {
        tipped = true;
        break;
      }
      const lean = (centerOfMass(items) - BED_CENTER) * LEAN_K + segment.bump;
      if (Math.abs(lean) > TIP) {
        tipped = true;
        remember(lean);
        break;
      }
      const ax = G * Math.sin(lean);
      const hold = MU * G * Math.cos(Math.abs(lean));
      const slip = Math.abs(ax) > hold ? ax - Math.sign(ax || 1) * hold : 0;
      for (const item of items) {
        if (!item.aboard) continue;
        item.vx = (item.vx + slip * DT) * DAMP;
        item.x += item.vx * DT * SCALE;
      }
      items = settle(items);
      for (const item of items) {
        const center = item.x + item.w / 2;
        if (center < 0 || center > BED_W) {
          item.aboard = false;
          item.y = 48;
        }
      }
      remember(lean);
    }
    if (tipped || items.some((item) => !item.aboard)) {
      tipped = true;
      break;
    }
  }

  const stable = !tipped && items.every((item) => item.aboard);
  return { stable, tipped: !stable, maxLean, frames, items };
}

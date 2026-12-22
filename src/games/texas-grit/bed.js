/**
 * The wagon bed as real bodies. A crate dropped into a third of the bed
 * falls, bumps the crate beside it, and comes to rest. The trail solver still
 * reads the settled left edge. Nothing here is a win or a loss.
 */

import { createWorld } from '../../kit/physics.js';
import { BED_W, CARGO } from './wagon.js';

/** The plank's top, in the same units as BED_W. */
export const FLOOR = 118;

export function createBed() {
  const world = createWorld({ width: BED_W, height: FLOOR, gravity: 1.2 });
  world.addWall(-16, FLOOR / 2, 32, FLOOR + 80);
  world.addWall(BED_W + 16, FLOOR / 2, 32, FLOOR + 80);
  const bodies = new Map();

  function specOf(id) {
    return CARGO[id] || null;
  }

  return {
    floor: FLOOR,
    /**
     * Put `id` on the bed. `centerX` is the crate's center.
     * `drop` starts it above the plank so it can fall and settle.
     */
    place(id, centerX, { drop = false } = {}) {
      const spec = specOf(id);
      if (!spec) return null;
      const prev = bodies.get(id);
      if (prev) world.remove(prev);
      const half = spec.w / 2;
      const x = Math.max(half + 4, Math.min(BED_W - half - 4, centerX));
      const y = drop ? Math.min(spec.h / 2 + 8, 28) : FLOOR - spec.h / 2 - 0.5;
      const body = world.addBlock(x, y, spec.w, spec.h, {
        restitution: 0.18,
        friction: 0.78,
        frictionAir: 0.05,
        density: 0.0014 * spec.mass,
        label: id,
      });
      bodies.set(id, body);
      return body;
    },
    remove(id) {
      const body = bodies.get(id);
      if (!body) return;
      world.remove(body);
      bodies.delete(id);
    },
    step(ms) {
      return world.step(ms);
    },
    /** True when every crate has nearly stopped. */
    resting() {
      for (const body of bodies.values()) {
        if (body.isSleeping) continue;
        const speed = Math.hypot(body.velocity?.x || 0, body.velocity?.y || 0);
        if (speed > 0.18) return false;
      }
      return true;
    },
    /** Drawing boxes: top-left `x`/`y`, size, and a small tilt. */
    items() {
      const out = [];
      for (const [id, body] of bodies) {
        const spec = specOf(id);
        if (!spec || !body?.position) continue;
        const angle = Math.max(-0.28, Math.min(0.28, body.angle || 0));
        out.push({
          id,
          x: body.position.x - spec.w / 2,
          y: body.position.y - spec.h / 2,
          w: spec.w,
          h: spec.h,
          angle,
        });
      }
      return out;
    },
    /** Left edges for the trail solver, the same shape `pack` expects. */
    placements() {
      return this.items().map((item) => ({ id: item.id, x: item.x }));
    },
    onContact(fn) {
      return world.onContact((pair) => {
        const a = pair?.bodyA;
        const b = pair?.bodyB;
        if (!a || !b) return;
        const cargo = [a, b].find((body) => bodies.get(body.label) === body);
        if (!cargo) return;
        const speed = Math.hypot(a.velocity?.x || 0, a.velocity?.y || 0)
          + Math.hypot(b.velocity?.x || 0, b.velocity?.y || 0);
        if (speed < 1.5) return;
        const spec = specOf(cargo.label);
        fn({ id: cargo.label, mass: spec?.mass || 1, speed });
      });
    },
    destroy() {
      bodies.clear();
      world.destroy();
    },
  };
}

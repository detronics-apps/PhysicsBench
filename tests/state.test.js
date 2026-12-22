import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { defaults, migrate, STAGE_IDS, VECTOR_IDS, STATE_VERSION } from '../js/state.js';
import { build, STAGES } from '../js/stages.js';
import { findBody } from '../js/world.js';
import { shapeById } from '../js/shapes.js';
import { fluidById } from '../js/drag.js';
import { worldById } from '../js/gravitation.js';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} !≈ ${b} (±${tol})`);

test('the defaults build a working bench at every step', () => {
  const d = defaults();
  assert.equal(d.version, STATE_VERSION);
  assert.deepEqual(STAGE_IDS, STAGES.map((s) => s.id));
  for (const stage of STAGES) {
    const s = build(stage.id, d.bench);
    assert.ok(findBody(s.world, 'main'), `${stage.id} lost the object`);
  }
});

test('the defaults point only at things that exist', () => {
  const b = defaults().bench;
  assert.equal(shapeById(b.shapeId).id, b.shapeId);
  for (const o of b.objects) assert.equal(shapeById(o.shapeId).id, o.shapeId);
  assert.equal(fluidById(b.fluidId).id, b.fluidId);
  assert.equal(worldById(b.planetId).id, b.planetId);
  // The default world's mass and radius are the real ones for that world.
  close(b.planetMass, worldById('earth').mass, 1e18);
  close(b.planetRadius, worldById('earth').radius, 1);
  for (const id of VECTOR_IDS) assert.equal(typeof defaults().vectors[id], 'boolean');
});

test('migrate returns the defaults for anything unusable', () => {
  for (const junk of [null, undefined, 42, 'nonsense', [], true]) {
    const m = migrate(junk);
    assert.equal(m.stage, defaults().stage);
    assert.equal(m.version, STATE_VERSION);
    assert.ok(m.bench.mass > 0);
  }
});

test('a partial state keeps what it has and defaults the rest', () => {
  const m = migrate({ stage: 'friction', bench: { mass: 7 } });
  assert.equal(m.stage, 'friction');
  assert.equal(m.bench.mass, 7);
  assert.equal(m.bench.pushForce, defaults().bench.pushForce);
  assert.equal(m.bench.fluidId, defaults().bench.fluidId);
});

test('a key present but undefined does not overwrite a good default', () => {
  // pitfalls.md #8: the exact trap a bare spread falls into.
  const m = migrate({ stage: undefined, theme: undefined, bench: { mass: undefined, pushForce: 33 } });
  assert.equal(m.stage, defaults().stage);
  assert.equal(m.theme, 'system');
  assert.equal(m.bench.mass, defaults().bench.mass);
  assert.equal(m.bench.pushForce, 33);
});

test('a hostile share link cannot reach the physics with a NaN', () => {
  // A fragment is a string a stranger can edit, and a NaN mass propagates
  // silently through every calculation rather than failing anywhere useful.
  const m = migrate({
    stage: '<script>', theme: 'neon',
    vectors: { velocity: 'yes', net: 1 },
    bench: {
      mass: NaN, size: -3, pushForce: 'hard', pushSeconds: Infinity,
      planetMass: 0, planetRadius: -1, muS: 9, muK: 99, restitution: 42,
      fluidId: 'lava', shapeId: 'blob', planetId: 'mordor',
    },
  });

  assert.ok(STAGE_IDS.includes(m.stage));
  assert.equal(m.theme, 'system');
  for (const [k, v] of Object.entries(m.bench)) {
    if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k} reached the physics as ${v}`);
  }
  assert.ok(m.bench.mass > 0 && m.bench.size > 0);
  assert.ok(m.bench.planetMass > 0 && m.bench.planetRadius > 0);
  assert.ok(m.bench.restitution >= 0 && m.bench.restitution <= 1);
  assert.equal(m.bench.fluidId, defaults().bench.fluidId);
  assert.equal(m.bench.shapeId, defaults().bench.shapeId);
  // Booleans must be booleans, or the arrow picker renders a string.
  for (const id of VECTOR_IDS) assert.equal(typeof m.vectors[id], 'boolean');
});

test('kinetic friction can never exceed static, whatever arrives', () => {
  // Not a preference — it is what the two words mean.
  assert.ok(migrate({ bench: { muS: 0.2, muK: 1.5 } }).bench.muK <= 0.2);
  assert.ok(migrate({ bench: { muS: 1.0, muK: 0.3 } }).bench.muK === 0.3);
});

test('a migrated hostile state still builds every step', () => {
  const m = migrate({ bench: { mass: 'x', size: NaN, planetRadius: 'huge', pushForce: -Infinity } });
  for (const stage of STAGES) {
    const s = build(stage.id, m.bench);
    for (const b of s.world.bodies) {
      assert.ok(Number.isFinite(b.mass) && b.mass > 0, `${stage.id}: ${b.id} mass`);
      assert.ok(Number.isFinite(b.pos.x) && Number.isFinite(b.pos.y), `${stage.id}: ${b.id} position`);
      assert.ok(Number.isFinite(b.vel.x) && Number.isFinite(b.vel.y), `${stage.id}: ${b.id} velocity`);
      assert.ok(Number.isFinite(b.radius) && b.radius > 0, `${stage.id}: ${b.id} radius`);
    }
  }
});

test('migration is idempotent — twice through changes nothing', () => {
  const once = migrate({ stage: 'fluid', bench: { mass: 2.5, fluidId: 'honey', slopeDeg: 12 } });
  assert.deepEqual(migrate(once), once);
  assert.deepEqual(migrate(defaults()), defaults());
});

test('a real old blob survives, rather than a freshly generated one', () => {
  // Pasted as a literal, as pitfalls.md #8 insists: a state saved before the
  // vector picker and the fluid step existed.
  const old = {
    version: 2,
    stage: 'surface',
    theme: 'dark',
    bench: { mass: 12, slopeDeg: 30, shapeId: 'cube' },
  };
  const m = migrate(old);
  // The surface step has since been folded into the friction step, so a reader
  // who saved on it lands there rather than being dropped back at step one.
  assert.equal(m.stage, 'friction');
  assert.equal(m.theme, 'dark');
  assert.equal(m.bench.mass, 12);
  assert.equal(m.bench.slopeDeg, 30);
  assert.equal(m.bench.shapeId, 'cube');
  // The slices it had never heard of arrive complete.
  assert.equal(typeof m.vectors.drag, 'boolean');
  assert.equal(m.bench.fluidId, defaults().bench.fluidId);
  assert.equal(m.transport.speed, defaults().transport.speed);
});

test('transport is clamped to something playable', () => {
  const m = migrate({ transport: { speed: 1000, stepSeconds: -5, scrubT: 'now', playing: 'yes' } });
  assert.ok(m.transport.speed <= 8 && m.transport.speed >= 0.05);
  assert.ok(m.transport.stepSeconds > 0);
  assert.equal(m.transport.playing, false);
  // `null` means "follow the live simulation", and `Number(null)` is 0 — which
  // would turn every reload into a timeline scrubbed back to the start.
  assert.equal(m.transport.scrubT, null);
  assert.equal(migrate({ transport: { scrubT: null } }).transport.scrubT, null);
  assert.equal(migrate({ transport: { scrubT: 2.5 } }).transport.scrubT, 2.5);
});

test('only stage:section booleans survive in the section flags', () => {
  const m = migrate({ ui: { sections: { 'push:object': true, x: 'yes', ['y'.repeat(200)]: false } } });
  assert.deepEqual(m.ui.sections, { 'push:object': true });
  assert.deepEqual(migrate({ ui: { sections: 'nope' } }).ui.sections, {});
});

/**
 * A negative push is turned round rather than thrown away.
 *
 * The force slider used to run from -200 to 200, so saved experiments and share
 * links carry negative forces meaning "the same push, the other way" — which is
 * what the angle already said. Clamping to zero would delete somebody's push
 * outright; turning it through half a turn leaves it doing exactly what it did.
 */
test('a saved negative push comes back the same push, pointing the same way', () => {
  const cases = [
    [-40, 0, 40, 180],      // pushing left, said as a negative force
    [-40, 180, 40, 0],      // and back again
    [-12, 90, 12, -90],     // up becomes down
    [-12, -90, 12, 90],
    [-5, 45, 5, -135],
  ];
  for (const [force, angleDeg, wantForce, wantAngle] of cases) {
    const m = migrate({ bench: { pushForce: force, pushAngleDeg: angleDeg } });
    assert.equal(m.bench.pushForce, wantForce, `force from ${force} at ${angleDeg}`);
    assert.equal(m.bench.pushAngleDeg, wantAngle, `angle from ${force} at ${angleDeg}`);

    // The physics of it is unchanged, which is the whole claim.
    const rad = (angleDeg * Math.PI) / 180;
    const wantRad = (wantAngle * Math.PI) / 180;
    assert.ok(Math.abs(force * Math.cos(rad) - wantForce * Math.cos(wantRad)) < 1e-9);
    assert.ok(Math.abs(force * Math.sin(rad) - wantForce * Math.sin(wantRad)) < 1e-9);
  }
});

test('a positive push is left exactly alone', () => {
  const m = migrate({ bench: { pushForce: 33, pushAngleDeg: -20 } });
  assert.equal(m.bench.pushForce, 33);
  assert.equal(m.bench.pushAngleDeg, -20);
});

/**
 * Which page is showing is part of the state, so a share link opens where the
 * sender was — including on the shelf of prepared experiments.
 */
test('the page is remembered, and only ever one of the two', () => {
  assert.equal(defaults().page, 'bench');
  assert.equal(migrate({ page: 'examples' }).page, 'examples');
  assert.equal(migrate({ page: 'bench' }).page, 'bench');
  // Anything else is somebody editing a share link by hand.
  assert.equal(migrate({ page: 'nonsense' }).page, 'bench');
  assert.equal(migrate({ page: 7 }).page, 'bench');
  assert.equal(migrate({}).page, 'bench');
});

/**
 * The push ceiling is set by what the bench is asked to do, not by taste.
 *
 * It was two minutes, which is fine for pushing a crate and useless for a
 * rocket: a Falcon 9 straight up needs 370 s of burn to reach the height the
 * ISS flies at, and a reader weakening it toward the point where it barely
 * beats its own weight needs up to 660. Lowering the ceiling under either of
 * those breaks the example quietly - the burn would be clamped on load and the
 * rocket would simply come up short - so the reason is written down here.
 */
test('a push can last as long as reaching the ISS altitude takes', () => {
  const ceiling = migrate({ bench: { pushSeconds: 1e9 } }).bench.pushSeconds;
  assert.ok(ceiling >= 370, `a ${ceiling} s ceiling cannot reach ISS altitude`);
  assert.ok(ceiling >= 660, `a ${ceiling} s ceiling leaves no room to weaken the rocket`);
  // And it is still a bound: nonsense does not get through.
  assert.ok(Number.isFinite(ceiling) && ceiling <= 3600, `${ceiling} s is not a bound`);
  assert.equal(migrate({ bench: { pushSeconds: -5 } }).bench.pushSeconds, 0);
});

// --- the layout belongs to the device, not to the experiment ---------------

test('a layout chosen on a phone never travels in a link or a file', () => {
  /*
   * `shareLink` and `projectJson` spread the whole state, so a field added to
   * `ui` travels by default. This one must not: a link made on a phone would
   * open a desktop with no sidebar, no header and no footer, and nothing on
   * screen to explain why. Null means "not chosen", which hands the decision
   * to the reader's own screen exactly as it does for a first-time visitor.
   */
  const source = read('../js/state.js');
  const fn = source.match(/function portable\(\) \{[\s\S]*?\n\}/)[0];
  assert.match(fn, /layout: null/);

  // Both routes out have to go through it, or one of them leaks the field.
  assert.match(source, /JSON\.stringify\(portable\(\)\)/, 'the share link');
  assert.match(source, /state: portable\(\)/, 'and the saved project file');

  // And anything unrecognised arriving from either reads as "not chosen".
  assert.equal(migrate({ ui: { layout: 'interactive' } }).ui.layout, 'interactive');
  assert.equal(migrate({ ui: { layout: 'kiosk' } }).ui.layout, null);
  assert.equal(migrate({}).ui.layout, null, 'and the default is unchosen');
});

test('underfoot is solid or a liquid; a gas underfoot is no floor at all', () => {
  for (const id of ['water', 'honey', 'glycerol', 'oil']) {
    assert.equal(migrate({ bench: { surfaceFluidId: id } }).bench.surfaceFluidId, id);
  }
  assert.equal(migrate({ bench: { surfaceFluidId: 'air' } }).bench.surfaceFluidId, 'solid');
  assert.equal(migrate({ bench: { fluidId: 'honey' } }).bench.fluidId, 'honey');
});

test('a save from before materials keeps its exact friction, as custom', () => {
  const old = migrate({ bench: { muS: 0.15, muK: 0.09, walls: [{ x1: 0, y1: 0, x2: 1, y2: 0, mu: 0.9 }] } });
  assert.equal(old.bench.surfaceMaterial, 'custom');
  assert.equal(old.bench.muS, 0.15);
  assert.equal(old.bench.walls[0].material, null, 'an old wall keeps its own μ');
  assert.equal(migrate({}).bench.surfaceMaterial, 'wood', 'a fresh bench is wood');
});

/**
 * One bench, one set of parameters, three ways of keeping them.
 *
 * | Session persistence | localStorage      | stays on this device       |
 * | Sharing             | the URL fragment  | never sent to a server     |
 * | Save / open         | a local JSON file | a plain file on your disk  |
 *
 * The fragment is the important one: everything after the `#` is handled by the
 * browser alone and never travels with the request, which is what makes "send
 * someone this exact experiment" a private operation.
 *
 * There is one parameter object, not one per step. The mass set in step one is
 * the mass in step six; walking forward through the stages adds controls
 * without resetting anything, and walking back hides them without losing them.
 *
 * Everything arriving from any of those three routes is older than the code
 * reading it, so it all goes through `migrate` — and nothing is merged with a
 * bare spread, because a key that is present but `undefined` will happily
 * overwrite a perfectly good default. See references/pitfalls.md #8.
 */

import { SURFACE_MATERIAL_IDS } from './friction.js';
import { STAGES, MAX_OBJECTS } from './stages.js';
import { MAX_WALLS } from './segments.js';
import { CONTROL_MODES } from './control.js';
import { WORLDS } from './gravitation.js';
import { SHAPES, MATERIALS } from './shapes.js';
import { FLUIDS } from './drag.js';
import { CHANNELS } from './recorder.js';
import { LEVEL_IDS, LAYOUTS } from './levels.js';
import { ACHIEVEMENTS } from './achievements.js';

const KEY = 'physics-bench';
/**
 * Liquids that can be the world underfoot: every real liquid, so the fluid
 * above and the fluid below can be compared for buoyancy. Not air or the
 * atmosphere — a gas underfoot is no different from no floor.
 */
export const UNDERFOOT_LIQUIDS = ['water', 'honey', 'glycerol', 'oil'];

export const STATE_VERSION = 3;

export const STAGE_IDS = STAGES.map((s) => s.id);

/** Steps that have been folded into others, and where their readers go now. */
/*
 * Steps that have been folded into others, and where their readers go now.
 *
 * 'mass' was a screen with one object on it and nothing you could do: the
 * only honest thing it taught was that nothing happens until something
 * pushes, which is what the push step opens by saying. A saved session or a
 * share link pointing at it lands there.
 */
const RETIRED_STAGES = { surface: 'friction', mass: 'push' };
const SHAPE_IDS = SHAPES.map((s) => s.id);
const FLUID_IDS = FLUIDS.map((f) => f.id);
const WORLD_IDS = [...WORLDS.map((w) => w.id), 'custom'];
const MATERIAL_IDS = MATERIALS.map((m) => m.id);
const CHANNEL_IDS = CHANNELS.map((c) => c.id);
const CONTROL_IDS = CONTROL_MODES.map((m) => m.id);
export const MAX_CANNONS = 6;

/** The parts of the page that can be printed, each switchable. */
export const PRINT_PARTS = ['drawing', 'inputs', 'measurements', 'graphs', 'working'];

/** Every arrow that can be drawn, and whether it starts switched on. */
export const VECTOR_IDS = ['velocity', 'acceleration', 'momentum', 'applied', 'control', 'weight', 'normal', 'friction', 'rolling', 'drag', 'buoyancy', 'net'];

export const defaults = () => ({
  version: STATE_VERSION,
  stage: 'push',
  theme: 'system',
  selectedId: 'main',
  /*
   * Which prepared experiment is on the bench, if any.
   *
   * Kept so the explanation of it survives a reload and travels in a share
   * link — someone sent a prepared scene should get the scene *and* the note
   * about what to do with it. Cleared the moment the reader changes the step,
   * because at that point they have left the experiment and the note would be
   * describing something no longer on screen.
   */
  exampleId: null,

  /*
   * Which page is showing: the bench, or the shelf of prepared experiments.
   *
   * A page and not an eighth step. The stepper means "physics steps whose
   * features accumulate", and there is a test holding each step to being a
   * superset of the last — a gallery has no features, no world and no arrows,
   * so as a stage it would fail that and every `featuresAt` caller would need a
   * guard for a stage that is not one. It is reached from the end of step
   * seven and sits at the end of the stepper, which is where a reader expects
   * it; only the code needs to know the difference.
   */
  page: 'bench',

  transport: {
    playing: false,
    speed: 1,
    stepSeconds: 0.02,
    scrubT: null,          // null means "follow the live simulation"
  },

  /*
   * Which arrows are drawn to begin with. Every one of them is switchable, so
   * this is only a question of what the first look should be — and a first look
   * with a dozen arrows on one object teaches nothing but that there are a lot
   * of arrows.
   *
   * The ones that start on are the ones a reader can name before they arrive:
   * how fast it is going, what it weighs, what is holding it back, and the sum.
   * The rest earn their place when they are the subject:
   *
   *   acceleration  reads as a second velocity arrow until something changes speed
   *   applied       zero-length until there is a push to draw
   *   normal        sits under the object, opposing a weight already shown
   *   rolling       so much smaller than the others that it reads as a dot
   *   momentum      points exactly where velocity points, and only separates
   *                 from it once two objects of different mass are compared
   */
  vectors: {
    velocity: true,
    acceleration: false,
    momentum: false,
    applied: false,
    weight: true,
    normal: false,
    friction: true,
    rolling: false,
    drag: true,
    buoyancy: true,
    control: true,
    net: true,
  },

  view: {
    showValues: true,
    showTrail: true,
    showGrid: true,
    graphs: true,

    /*
     * How far apart the metre grid is drawn. 'auto' picks a spacing that keeps
     * the lines 40–120 px apart whatever the zoom, which is right for reading
     * and wrong for comparing two runs at different scales.
     */
    grid: 'auto',

    /*
     * Where the drawing is looking.
     *
     * 'auto' frames whatever is on the bench, which is what you want until it
     * is not: a cannon shot arcing away or a planet arriving pulls the view out
     * until the thing you were watching is a speck, and there was no way back
     * except resetting the whole experiment. 'manual' holds a centre and a
     * width, and Home returns to following the scene.
     */
    camera: { mode: 'auto', cx: 0, cy: 0, span: 6 },

    /*
     * What goes on the printed sheet — which is also what goes into a PDF,
     * since "save as PDF" is a printer as far as a browser is concerned. No
     * library is involved and none is needed: the page already knows how to lay
     * itself out on paper, and a second renderer would be a second thing to
     * keep in step with the first.
     */
    print: {
      drawing: true, inputs: true, measurements: true, graphs: true, working: true,
    },
  },

  /** The one object on the bench, and everything that has been added to it. */
  bench: {
    /*
     * The object itself.
     *
     * The mass is not a round number because it is not chosen: a 0.5 m sphere
     * of expanded polystyrene at 20 kg/m3 weighs 20 x (4/3)pi(0.25)^3 kg, and
     * that is where every digit of it comes from. Rounding it to 1.3 would put
     * the density panel at 19.86 kg/m3 and quietly make the app disagree with
     * its own material table on the very first screen.
     *
     * Starting on a foam rather than a steel ball also means the fluid step has
     * something to show: at this density air is worth noticing, and water lifts
     * it rather than swallowing it.
     */
    mass: 1.308996938995747,
    size: 0.5,
    shapeId: 'sphere',
    materialId: 'polystyrene',
    x0: 0,
    y0: 0,
    v0: 0,
    /*
     * Which way it is already going, anticlockwise from the right.
     *
     * The starting velocity was a single signed number, which is a speed along
     * x and nothing else — fine while the only thing that moved was a crate on
     * a bench, and not enough the moment anything could be thrown. Zero by
     * default, so every saved experiment and every share link made before this
     * existed means exactly what it meant before.
     */
    v0AngleDeg: 0,

    /*
     * The push: how hard, which way, for how long.
     *
     * Zero to begin with, so nothing moves until the reader moves it. Note that
     * this leaves step two inert on arrival — the step is about the push, and
     * the push is off. Raise this to 10 if the opening should demonstrate
     * itself rather than wait.
     */
    pushForce: 0,
    pushAngleDeg: 0,
    pushSeconds: 2,

    // The second mass, before it is a world.
    /*
     * A thousand tonnes: a boulder the size of a house, so the pull it exerts
     * is small but not invisible, and the growth into a planet starts from
     * something that is already big. Sized as rock (about 3,000 kg/m³) — a
     * thousand tonnes in a one-metre ball would be denser than anything on
     * Earth — and far enough off that the two do not overlap.
     */
    otherMass: 1e6,
    otherSize: 8.6,
    otherX: 10,

    /*
     * Which world the bench is on. `space` takes away the floor and the field
     * together, which is the honest pairing: there is no such thing as a world
     * with gravity and nothing to stand on, or a floor with nothing holding you
     * to it.
     */
    worldMode: 'planet',

    // The world, given as mass and radius — g is computed, never looked up.
    planetId: 'earth',
    planetMass: 5.9722e24,
    planetRadius: 6.371e6,

    /*
     * How far above the surface the object is released, at the step where the
     * ground has not been drawn yet.
     *
     * This lived only in `state.bench` as an undeclared extra: `migrate` builds
     * a fresh object from the keys it knows, so every reload and every share
     * link silently dropped it back to the default. Declared, it survives.
     */
    dropHeight: 0,

    /*
     * The surface: what the floor is made of. Friction is then looked up for
     * each object's own material against it, because μ belongs to the pair
     * touching. Wood, because that is what a bench is.
     *
     * 'custom' is the Advanced override, where muS and muK below apply to
     * everything alike — "what would μ = 1.7 do?" is still a fair question.
     */
    slopeDeg: 0,
    surfaceMaterial: 'wood',
    muS: 0.5,
    muK: 0.3,

    // The fluid.
    fluidId: 'air',

    /*
     * What the world is made of underfoot: 'solid', or any fluid.
     *
     * Solid ground by default, because that is what a bench is. Choose water
     * and the floor stops being a floor — everything below the line is water,
     * everything above it is whatever the fluid above is set to, and an object
     * dropped in falls through one into the other and settles where its
     * density says. It is the only way to watch buoyancy *arrive* rather than
     * start out already applied.
     */
    surfaceFluidId: 'solid',

    // Bounciness, where every object does not bring its own.
    restitution: 0.6,

    /*
     * Where bounciness comes from.
     *
     *   material  each impact uses the two objects' own materials, so A into B
     *             and A into C are different collisions
     *   fixed     one number for the whole scene
     */
    bounceMode: 'material',

    /*
     * Whether solid objects bounce off each other at all.
     *
     * Overruled where mutual gravitation is the model, because there it is not
     * a preference: 1/r² has a singularity at zero separation, and two bodies
     * that can pass through each other find it.
     */
    collisions: true,

    /*
     * Every object after the first, each with its own size, mass and shape.
     * The main object keeps its own named parameters above because the whole
     * teaching spine refers to them; these are the ones you add.
     *
     * `y` is a height above the surface where there is a surface, so "two
     * metres up" means the same thing on a tilted ramp as on a flat floor.
     */
    objects: [
      { id: 'o2', mass: 1, size: 0.4, shapeId: 'sphere', materialId: 'rubber', x: 1, y: 0, vx: 0, vy: 0 },
    ],

    /*
     * Drawn obstacles: ramps, barriers, the walls of a box.
     *
     * One ramp, sitting just past the second ball. Its coordinates came from
     * dragging on the drawing, so they are rounded to the centimetre here and
     * the near end is snapped to the floor — it was drawn 17 mm underneath it,
     * which is a hand missing by a pixel and not a decision.
     */
    walls: [
      { x1: 1.68, y1: 0, x2: 3.56, y2: 1.2, bulge: 0, restitution: 0.3, mu: 0.6, material: 'wood' },
    ],

    /*
     * Cannons, which give an object an initial velocity and nothing more.
     *
     * These three lines are one scene: a cannon at the left lobs a steel ball
     * along the floor every two seconds, into the polystyrene sphere at the
     * origin, which shunts the rubber ball into the ramp. Light thing hit by
     * heavy thing, then heavy thing hit by light thing, then a slope — three
     * collisions worth watching in one shot, and none of it visible until the
     * step that introduces cannons, because the steps gate what is drawn.
     */
    cannons: [
      {
        id: 'cannon1', x: -3, y: 0.2, angleDeg: 5, speed: 9,
        mass: 0.5, size: 0.2, shapeId: 'sphere', materialId: 'steel',
        muS: 2, muK: 1.5, rolling: 0.25, everySeconds: 2,
      },
    ],

    /** Driving one of the objects by hand. */
    control: { mode: 'none', targetId: 'main', strength: 15 },
  },

  graphChannels: [],
  // `tool` is what the drawing surface currently does when you drag on it.
  // It lives here rather than in the module because arming it has to survive a
  // re-render, and nowhere else does.
  ui: {
    sections: {},
    /*
     * Which panels the reader has pinned open, against the accordion.
     *
     * Kept beside `sections` and keyed the same way. A lock is a preference
     * about how to read the app rather than part of an experiment, so it
     * persists but says nothing about the physics.
     */
    locks: {},
    tool: 'none',

    /*
     * How much of the bench is on screen.
     *
     * Simple by default, because the first screen a stranger sees decides
     * whether they stay. The level hides; it never changes a value, so nothing
     * folded away here is reset or ignored — the physics runs in full at every
     * level. See js/levels.js.
     */
    level: 'simple',

    /*
     * Which layout: the page, or the drawing full screen.
     *
     * `null` means nobody has chosen, and that is the whole mechanism. A reader
     * who has never expressed a preference gets whatever their screen suggests
     * — a phone opens in Interactive — and the moment they choose, the choice
     * is stored here and the screen is never consulted again. Without the third
     * value, pressing the X on a phone would be undone by the next reload,
     * which is a mode you cannot leave.
     */
    layout: null,

    /*
     * Which hand the on-screen joystick is for, on a phone: 'left', 'right',
     * or null for not chosen (right). A fact about the person holding this
     * device, so like the layout it is kept out of share links.
     */
    joystick: null,

    /*
     * Which graph is kept on screen in Interactive, or null for none.
     *
     * One at a time, deliberately: two graphs on a phone are two unreadable
     * graphs. Stored against the group's id rather than its label, because the
     * label is prose and gets rewritten.
     */
    strip: null,

    /*
     * When this reader first opened the app, or null if they have not.
     *
     * A timestamp rather than a flag, because "when" is the more useful thing
     * to have kept and costs the same. It is what stops the welcome nagging:
     * it appears once, and after that it lives in the guide.
     */
    onboardedAt: null,

    /*
     * Which discoveries have been made, as `{ id: whenISO }`.
     *
     * Persisted, unlike a banner dismissal, because finding a thing is a fact
     * about this reader rather than about this session — and being told twice
     * that you have discovered something is being told you have not.
     */
    found: {},

    /*
     * How the run is recorded, and what that costs.
     *
     * Every number here is a real trade rather than a preference, which is why
     * the settings panel prints the measured error beside each rate instead of
     * asking anyone to guess. Sampling finer catches sharper peaks; the only
     * quantities that move are the fast-reversing ones, and a fixed frame budget
     * means catching them costs simulated seconds of history.
     */
    recording: {
      // Frames held. 18,000 is five minutes at 1x, and measures 56 MB with five
      // objects on the bench, 88 MB with ten - against 105 MB for the 4,000
      // frames and 67 seconds this replaces.
      budget: 18000,
      // Simulated seconds kept at the full rate before history is thinned.
      window: 60,
      halveHistory: true,
      // Never thin history below this, however coarse the live rate gets:
      // halving 20/s would leave 10/s, where a peak reads a third low.
      floor: 30,
      /*
       * Playback speed to samples per simulated second.
       *
       * Slower means you are inspecting, so it buys resolution - 0.1x records
       * every physics step. Faster means you are skimming, so it spends
       * resolution on reach. The product is close to flat, so recording never
       * costs more per wall-clock second just because the clock is turned up.
       */
      rates: {
        '0.1': 240, '0.25': 120, '1': 60, '2': 30, '4': 20,
      },
    },
  },
});

export const state = defaults();

/* ------------------------------------------------------------ coercion -- */

const num = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
const clamp = (value, lo, hi, fallback) => Math.min(hi, Math.max(lo, num(value, fallback)));
const bool = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
/** Positive masses only. A zero mass divides by zero in F = ma. */
const mass = (value, fallback) => clamp(value, 1e-6, 1e32, fallback);

/**
 * Recording settings, coerced.
 *
 * A share link is a string a stranger can edit, so a rate of zero or a budget
 * of a billion has to come out of here as something the recorder can live
 * with. Rates are clamped to the range the physics can actually offer: 240 is
 * every step, and below 10 a peak reads more than a third low.
 */
function recordingFrom(incoming, d) {
  const rates = {};
  for (const [speed, fallback] of Object.entries(d.rates)) {
    rates[speed] = clamp(incoming?.rates?.[speed], 5, 240, fallback);
  }
  return {
    budget: Math.round(clamp(incoming?.budget, 1000, 60000, d.budget)),
    window: clamp(incoming?.window, 0, 300, d.window),
    halveHistory: typeof incoming?.halveHistory === 'boolean' ? incoming.halveHistory : d.halveHistory,
    floor: clamp(incoming?.floor, 5, 240, d.floor),
    rates,
  };
}

/**
 * A push, as a size and a direction — never a negative size.
 *
 * The force slider used to run from -200 to 200, so a saved experiment can
 * carry a negative one, meaning "the same push, the other way". That is what
 * the angle says, and having two controls able to say it left them free to
 * disagree. Clamping the force to zero would silently delete somebody's push,
 * so it is turned through half a turn instead and comes out doing exactly what
 * it did before.
 */
function pushFrom(b, d) {
  /*
   * A hundred kilonewtons was the whole range, which is a bench limit rather
   * than a physical one: a Falcon 9 leaves the pad on 7.6 MN and a Saturn V on
   * 35, so the interesting end of rocketry was seventy-six times outside what
   * could be saved. The slider still offers twenty times the weight of
   * whatever is on the bench, so nothing about the ordinary case changes.
   */
  const force = clamp(b.pushForce, -1e9, 1e9, d.pushForce);
  const angleDeg = clamp(b.pushAngleDeg, -180, 180, d.pushAngleDeg);
  if (force >= 0) return { force, angleDeg };
  const turned = angleDeg > 0 ? angleDeg - 180 : angleDeg + 180;
  return { force: -force, angleDeg: clamp(turned, -180, 180, d.pushAngleDeg) };
}

/**
 * Bring any incoming state — old, partial, or hostile — up to the current
 * shape. Every field is coerced rather than trusted: a share link is a string
 * a stranger can edit, and a NaN mass reaches the physics as a silent NaN
 * everywhere rather than an error anyone can act on.
 */
export function migrate(incoming) {
  const base = defaults();
  if (!incoming || typeof incoming !== 'object') return base;

  const b = incoming.bench && typeof incoming.bench === 'object' ? incoming.bench : {};
  const d = base.bench;
  const push = pushFrom(b, d);

  return {
    version: STATE_VERSION,
    // A saved session or a share link may name the surface step, which no
    // longer exists. Sending it to the step that absorbed it is the only
    // answer that keeps the reader where they were; the plain fallback would
    // drop them back at step one.
    stage: oneOf(RETIRED_STAGES[incoming.stage] ?? incoming.stage, STAGE_IDS, base.stage),
    theme: oneOf(incoming.theme, ['system', 'light', 'dark'], base.theme),
    selectedId: typeof incoming.selectedId === 'string' ? incoming.selectedId : 'main',
    exampleId: typeof incoming.exampleId === 'string' ? incoming.exampleId : null,
    page: oneOf(incoming.page, ['bench', 'examples', 'guide', 'achievements'], 'bench'),

    transport: {
      playing: bool(incoming.transport?.playing, false),
      speed: clamp(incoming.transport?.speed, 0.05, 8, base.transport.speed),
      stepSeconds: clamp(incoming.transport?.stepSeconds, 0.001, 1, base.transport.stepSeconds),
      // `null` means "follow the live simulation", and `Number(null)` is 0 —
      // which would turn every reload into a timeline scrubbed back to the
      // start, with the simulation apparently frozen.
      scrubT: incoming.transport?.scrubT === null || incoming.transport?.scrubT === undefined
        ? null
        : (Number.isFinite(Number(incoming.transport.scrubT)) ? Number(incoming.transport.scrubT) : null),
    },

    vectors: Object.fromEntries(VECTOR_IDS.map((id) =>
      [id, bool(incoming.vectors?.[id], base.vectors[id])])),

    view: {
      showValues: bool(incoming.view?.showValues, true),
      showTrail: bool(incoming.view?.showTrail, true),
      showGrid: bool(incoming.view?.showGrid, true),
      graphs: bool(incoming.view?.graphs, true),
      // A grid may be as fine as a millimetre now, so the floor comes down
      // with the ceiling — the old guard only refused values at or below zero.
      grid: incoming.view?.grid === 'auto' || !(Number(incoming.view?.grid) > 0)
        ? 'auto'
        : Math.min(1000, Math.max(1e-4, Number(incoming.view.grid))),
      camera: {
        mode: oneOf(incoming.view?.camera?.mode, ['auto', 'manual', 'follow'], 'auto'),
        cx: clamp(incoming.view?.camera?.cx, -1e6, 1e6, 0),
        cy: clamp(incoming.view?.camera?.cy, -1e6, 1e6, 0),
        span: clamp(incoming.view?.camera?.span, 1e-4, 1e9, 6),
      },
      print: Object.fromEntries(PRINT_PARTS.map((k) =>
        [k, bool(incoming.view?.print?.[k], true)])),
    },

    bench: {
      mass: mass(b.mass, d.mass),
      size: clamp(b.size, 0.01, 200, d.size),
      shapeId: oneOf(b.shapeId, SHAPE_IDS, d.shapeId),
      materialId: oneOf(b.materialId, MATERIAL_IDS, d.materialId),
      x0: clamp(b.x0, -500, 500, d.x0),
      y0: clamp(b.y0, -500, 500, d.y0),
      v0: clamp(b.v0, -500, 500, d.v0),
      v0AngleDeg: clamp(b.v0AngleDeg, -180, 180, d.v0AngleDeg),

      pushForce: push.force,
      pushAngleDeg: push.angleDeg,
      /*
       * Twelve minutes, and the number is measured rather than picked.
       *
       * The old ceiling was two minutes, which is a bench limit: a Falcon 9
       * pointed straight up needs 370 s of burn to arrive at the height the
       * ISS flies at. The rest is the room the example invites a reader into
       * - weakening the rocket toward the point where it barely out-pushes
       * its own weight makes the climb longer, and at a thrust of 1.15 times
       * its weight it still gets there in 660 s. Below that it diverges, and
       * a rocket that cannot beat its own weight never arrives at all.
       *
       * This is a bound against a corrupt share link, not a statement about
       * physics, so it wants to be comfortably past the longest useful burn
       * and no larger.
       */
      pushSeconds: clamp(b.pushSeconds, 0, 720, d.pushSeconds),

      otherMass: mass(b.otherMass, d.otherMass),
      otherSize: clamp(b.otherSize, 0.01, 1e9, d.otherSize),
      otherX: clamp(b.otherX, -1000, 1000, d.otherX),

      worldMode: oneOf(b.worldMode, ['planet', 'space'], d.worldMode),
      planetId: oneOf(b.planetId, WORLD_IDS, d.planetId),
      planetMass: mass(b.planetMass, d.planetMass),
      planetRadius: clamp(b.planetRadius, 1, 1e12, d.planetRadius),

      // Up to a hundred thousand kilometres: dragging it out to orbit is fair.
      dropHeight: clamp(b.dropHeight, 0, 1e8, d.dropHeight),
      slopeDeg: clamp(b.slopeDeg, -60, 60, d.slopeDeg),
      /*
       * A save from before surfaces had materials carried its friction as two
       * numbers. Keep exactly those numbers, as the custom override, rather
       * than quietly swapping in a material it never chose.
       */
      surfaceMaterial: oneOf(b.surfaceMaterial, [...SURFACE_MATERIAL_IDS, 'custom'],
        b.surfaceMaterial === undefined && Number.isFinite(b.muS) ? 'custom' : d.surfaceMaterial),
      muS: clamp(b.muS, 0, 5, d.muS),
      // Kinetic friction cannot exceed static — that is not a preference, it is
      // what the two words mean.
      muK: Math.min(clamp(b.muK, 0, 5, d.muK), clamp(b.muS, 0, 5, d.muS)),

      fluidId: oneOf(b.fluidId, FLUID_IDS, d.fluidId),
      // Underfoot is solid or a liquid; a gas underfoot is just no floor.
      surfaceFluidId: oneOf(b.surfaceFluidId, ['solid', ...UNDERFOOT_LIQUIDS], d.surfaceFluidId),

      restitution: clamp(b.restitution, 0, 1, d.restitution),
      collisions: bool(b.collisions, d.collisions),
      bounceMode: oneOf(b.bounceMode, ['material', 'fixed'], d.bounceMode),

      // Version 2 kept exactly one collision partner in five loose fields.
      // Carry it into the list rather than dropping it, so an old share link
      // opens with the experiment its author set up.
      objects: objectsFrom(b, d),
      walls: wallsFrom(b.walls),
      cannons: cannonsFrom(b.cannons),
      control: {
        mode: oneOf(b.control?.mode, CONTROL_IDS, d.control.mode),
        targetId: typeof b.control?.targetId === 'string' ? b.control.targetId.slice(0, 40) : d.control.targetId,
        strength: clamp(b.control?.strength, 0, 500, d.control.strength),
      },
    },

    graphChannels: Array.isArray(incoming.graphChannels)
      ? incoming.graphChannels.filter((id) => CHANNEL_IDS.includes(id)).slice(0, 8)
      : [],
    ui: {
      sections: sectionFlags(incoming.ui?.sections),
      locks: sectionFlags(incoming.ui?.locks),
      tool: oneOf(incoming.ui?.tool, ['none', 'wall', 'arc', 'pan'], 'none'),
      level: oneOf(incoming.ui?.level, LEVEL_IDS, base.ui.level),
      // Anything unrecognised reads as "not chosen", so the screen decides.
      layout: oneOf(incoming.ui?.layout, LAYOUTS, null),
      joystick: oneOf(incoming.ui?.joystick, ['left', 'right'], null),
      // Not checked against the step's graphs here: which groups exist
      // depends on the step, and a graph that is not on this one simply
      // does not draw.
      strip: typeof incoming.ui?.strip === 'string' ? incoming.ui.strip.slice(0, 40) : null,
      /*
       * Only ever a string that looks like a date, or null.
       *
       * A share link carries this, and a reader opening somebody else's link
       * should not be shown the welcome — they have been sent something
       * specific. Anything else in the field reads as "not yet onboarded".
       */
      onboardedAt: typeof incoming.ui?.onboardedAt === 'string'
        ? incoming.ui.onboardedAt.slice(0, 40)
        : null,
      found: foundFlags(incoming.ui?.found),
      recording: recordingFrom(incoming.ui?.recording, base.ui.recording),
    },
  };
}

/**
 * The object list, from either the current shape or version 2's five fields.
 *
 * Ids are regenerated by position rather than trusted, because they are what
 * the live-update path matches bodies on: a duplicate id arriving from a share
 * link would silently make two objects share one set of parameters.
 */
function objectsFrom(b, d) {
  const incoming = Array.isArray(b.objects)
    ? b.objects
    : (b.mass2 !== undefined
      ? [{ mass: b.mass2, size: b.size2, shapeId: b.shape2Id, x: b.x2, y: 0, vx: b.v2, vy: 0 }]
      : null);
  if (!incoming) return d.objects.map((o) => ({ ...o }));

  return incoming
    .filter((o) => o && typeof o === 'object')
    .slice(0, MAX_OBJECTS - 1)
    .map((o, i) => ({
      id: `o${i + 2}`,
      mass: mass(o.mass, 1),
      size: clamp(o.size, 0.01, 20, 0.4),
      shapeId: oneOf(o.shapeId, SHAPE_IDS, 'sphere'),
      materialId: oneOf(o.materialId, MATERIAL_IDS, 'rubber'),
      x: clamp(o.x, -500, 500, 0),
      y: clamp(o.y, -500, 500, 0),
      vx: clamp(o.vx, -500, 500, 0),
      vy: clamp(o.vy, -500, 500, 0),
      /*
       * The earliest step it belongs to. Absent on everything made before
       * masses could be added from step two, which is the right reading of it:
       * those objects belonged to the fluid step onwards and still do.
       */
      ...(STAGE_IDS.includes(o.from) ? { from: o.from } : {}),
    }));
}

function wallsFrom(incoming) {
  if (!Array.isArray(incoming)) return [];
  return incoming
    .filter((w) => w && typeof w === 'object')
    .slice(0, MAX_WALLS)
    .map((w) => ({
      x1: clamp(w.x1, -1000, 1000, 0),
      y1: clamp(w.y1, -1000, 1000, 0),
      x2: clamp(w.x2, -1000, 1000, 1),
      y2: clamp(w.y2, -1000, 1000, 0),
      // How far it bows off straight. Absent means zero means straight, which
      // is what every wall drawn before curves existed is.
      bulge: clamp(w.bulge, -1000, 1000, 0),
      restitution: clamp(w.restitution, 0, 1, 0.3),
      mu: clamp(w.mu, 0, 5, 0.6),
      /*
       * What it is made of; μ is looked up for whatever touches it. A wall
       * saved before walls had materials keeps the μ it was saved with — null
       * here, so the solver uses `mu` — rather than quietly turning to wood.
       */
      material: oneOf(w.material, SURFACE_MATERIAL_IDS, null),
    }))
    // A zero-length wall is a click that missed, not an obstacle.
    .filter((w) => Math.hypot(w.x2 - w.x1, w.y2 - w.y1) > 1e-6);
}

function cannonsFrom(incoming) {
  if (!Array.isArray(incoming)) return [];
  return incoming
    .filter((c) => c && typeof c === 'object')
    .slice(0, MAX_CANNONS)
    .map((c, i) => ({
      id: `cannon${i + 1}`,
      x: clamp(c.x, -500, 500, 0),
      y: clamp(c.y, -500, 500, 1),
      angleDeg: clamp(c.angleDeg, -180, 180, 45),
      speed: clamp(c.speed, 0, 500, 8),
      mass: mass(c.mass, 0.5),
      size: clamp(c.size, 0.01, 5, 0.2),
      shapeId: oneOf(c.shapeId, SHAPE_IDS, 'sphere'),
      materialId: oneOf(c.materialId, MATERIAL_IDS, 'steel'),
      muS: clamp(c.muS, 0, 5, 2),
      muK: Math.min(clamp(c.muK, 0, 5, 1.5), clamp(c.muS, 0, 5, 2)),
      rolling: clamp(c.rolling, 0, 2, 0.25),
      everySeconds: clamp(c.everySeconds, 0, 60, 1),
      /*
       * A name the reader gave it, shown in its panel and in the list. Text
       * that comes back from a link or a file is only ever written as text, so
       * the length is the only thing to limit; empty means "Cannon 2".
       */
      ...(typeof c.name === 'string' && c.name.trim() ? { name: c.name.trim().slice(0, 40) } : {}),
    }));
}

/** Only `stage:section -> boolean` survives; anything else in there is noise. */
/**
 * Which achievements are held, coerced.
 *
 * Only ids this build knows, so a share link cannot inject entries, and the
 * value is kept as a short string because it is a date to show, not data to
 * compute with.
 */
function foundFlags(incoming) {
  const out = {};
  if (!incoming || typeof incoming !== 'object') return out;
  for (const a of ACHIEVEMENTS) {
    const at = incoming[a.id];
    if (typeof at === 'string') out[a.id] = at.slice(0, 40);
    else if (at === true) out[a.id] = '';
  }
  return out;
}

function sectionFlags(incoming) {
  const out = {};
  if (!incoming || typeof incoming !== 'object') return out;
  for (const [key, value] of Object.entries(incoming)) {
    if (typeof key === 'string' && key.length <= 80 && typeof value === 'boolean') out[key] = value;
  }
  return out;
}

/* ---------------------------------------------------------- the routes -- */

export function load() {
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { stored = null; }

  let shared = null;
  if (typeof location !== 'undefined' && location.hash.length > 1) {
    try { shared = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch { shared = null; }
  }

  Object.assign(state, migrate(shared || stored));
  // Arriving from a share link should not immediately start running: the point
  // of a shared experiment is the setup, and the recipient presses Play.
  state.transport.playing = false;

  /*
   * Opening the app puts you at the start of the bench.
   *
   * The steps are a progression through one subject, and every one of them
   * assumes the one before it. Restoring somebody to step six a week later
   * drops them into fluids and collisions with no memory of how the object got
   * there — the settings are all still theirs, which is the point of them
   * persisting, but the place to read them from is the beginning.
   *
   * A share link is the exception: it names a step on purpose, and its sender
   * meant that one.
   */
  if (!shared) {
    state.stage = defaults().stage;
    state.page = 'bench';
  }
  return state;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: carry on */ }
}

let pending = null;
/** Writing on every keystroke is wasteful; writing never loses work. */
export function saveSoon() {
  if (pending) clearTimeout(pending);
  pending = setTimeout(() => { pending = null; save(); }, 400);
}

/**
 * The state as it should travel, in a link or a file.
 *
 * Two things are facts about the device reading rather than about the
 * experiment, and both have to be dropped or they arrive as instructions:
 *
 *   layout   a link made on a phone would otherwise reshape a desktop into
 *            the full-screen mode, with the sidebar gone and no explanation.
 *            Null means "not chosen", which lets the recipient's own screen
 *            decide — exactly what it does for a first-time visitor.
 *   playing  a shared experiment is a setup; the recipient presses Play.
 */
function portable() {
  return {
    ...state,
    transport: { ...state.transport, playing: false, scrubT: null },
    ui: { ...state.ui, layout: null, joystick: null },
  };
}

/** A link that reopens this exact experiment. The fragment never leaves the browser. */
export function shareLink() {
  return `${location.origin}${location.pathname}#${encodeURIComponent(JSON.stringify(portable()))}`;
}

export const projectJson = () =>
  JSON.stringify({ app: 'physics-bench', saved: new Date().toISOString(), state: portable() }, null, 2);

/** Read a project file back, tolerating both the wrapper and a bare state. */
export function loadProject(text) {
  const parsed = JSON.parse(text);
  Object.assign(state, migrate(parsed?.state ?? parsed));
  return state;
}

export function reset() {
  Object.assign(state, defaults());
  return state;
}

/**
 * The bench: the object, whatever it is sitting on, and every physical quantity
 * drawn as an arrow. The one place world metres become screen pixels.
 *
 * Four rules run through the whole renderer, and all four come from the
 * teaching rather than from graphics.
 *
 * **One scale per quantity.** Every force arrow is drawn to the same
 * newtons-per-pixel, every velocity arrow to the same metres-per-second-per-
 * pixel. That is what makes the picture carry information: if the friction
 * arrow is half the applied arrow, friction really is half. Normalising each
 * arrow separately to look tidy would make the drawing pretty and useless.
 *
 * **One colour per quantity, everywhere.** The colour beside a number in the
 * inspector is the colour of the arrow on the drawing, because both come from
 * the same token in `js/forces.js`.
 *
 * **Every arrow can be switched off.** Nine arrows on one object is a thicket,
 * and the interesting question is usually about two of them. The picker decides
 * what is drawn; this file only asks whether each one is wanted.
 *
 * **A shape looks like the shape it is.** A streamlined teardrop drawn as a
 * rectangle with C_d = 0.04 written under it teaches nothing, so every shape
 * carries its own outline and the renderer draws that. A car gets two outlines,
 * and which one is right depends on whether the scene has a "down" in it.
 */

import { svg, el } from './dom.js';
import {
  createCamera, toScreen, toPixels, boundsFor, arrowHead, gridLines, clampLabel, visibleWorld,
  placeLabels,
} from '../camera.js';
import { FORCE_STYLE } from '../forces.js';
import { forcesFor } from '../world.js';
import { horizonSag } from '../gravitation.js';
import { LANDMARKS, ISS_ALTITUDE } from '../atmosphere.js';
import { outline, outlineParts, outlineFront, detail, detailFront, wheelPivot } from '../shapes.js';
import { wallBounds, alongWall, arcOf } from '../segments.js';
import { elevation } from '../world.js';
import { len, scale as vscale, norm, perp } from '../vec.js';
import { alongSurface } from '../orient.js';
import { fmtFixed, fmtLength } from '../format.js';

const VIEW_W = 880;

/*
 * How tall the canvas is, in its own coordinates. 460 by default — the shape
 * the drawing has always had inside the page layout.
 *
 * Variable, because Interactive gives the drawing the whole screen and a fixed
 * shape cannot fill it. A phone in portrait is roughly 1:2; at 880 x 460 the
 * drawing is as tall as its width allows — 196 px on a 375 px screen — and the
 * other 560 px of a full-screen stage would be empty. Matching the canvas to
 * the stage lets the same scene be drawn tall, which on a phone means sky to
 * throw something into rather than a letterbox with margins.
 *
 * A module variable set at the top of `renderScene`, rather than a parameter
 * threaded through a dozen private drawing functions that each want to know
 * where the bottom of the canvas is. Rendering is synchronous and single
 * threaded, so "the height of the canvas being drawn" is a safe thing for them
 * to read — and `sceneCamera`, which the pointer maths calls *after* a render
 * to convert a tap back into metres, has to use the same value the live SVG was
 * drawn with. A parameter would have let those two drift apart.
 */
let VIEW_H = 460;
export const DEFAULT_VIEW_H = 460;

/**
 * How tall a label actually renders, including the ascender and descender.
 *
 * Measured rather than assumed: an 11px font produces a 15px box and a 10.5px
 * one produces 14px, and telling the placer they were 11 is exactly how two
 * labels ended up touching after the placer had declared them clear.
 */
const LABEL_H = { arrow: 14, body: 15 };

/**
 * Above this many objects, only the selected one gets numbers on its arrows.
 *
 * Nine arrows on one object is a thicket, which the picker exists to thin.
 * Seven objects with six arrows each is a different failure altogether: forty
 * pieces of text competing for one canvas, and no amount of moving them apart
 * makes that readable. The arrows themselves stay — their directions and
 * lengths are still the picture — and the numbers move to the inspector, which
 * is where a value you want to read precisely belongs anyway.
 */
const CROWD_LIMIT = 3;

/** How long the longest arrow of each kind is drawn, in pixels. */
const ARROW_PX = { force: 74, velocity: 64, acceleration: 56, momentum: 56 };

/**
 * Room for an arrow beyond the body it comes from — shaft, head and label.
 *
 * Reserved as padding in pixels, not by widening the world. Widening the world
 * compounds: the margin in metres depends on the scale, which the margin has
 * just changed, and a small scene zooms out chasing its own tail.
 */
const ARROW_MARGIN_PX = Math.max(...Object.values(ARROW_PX)) + 26;
const SCENE_PADDING = 18 + ARROW_MARGIN_PX;

export const VECTOR_STYLE = {
  velocity: { label: 'Velocity', symbol: 'v', token: '--vec-velocity', unit: 'm/s' },
  acceleration: { label: 'Acceleration', symbol: 'a', token: '--vec-acceleration', unit: 'm/s²' },
  momentum: { label: 'Momentum', symbol: 'p', token: '--vec-momentum', unit: 'kg·m/s' },
};

/**
 * Draw the bench.
 *
 * @param {object} world
 * @param {object} options
 *   `{ selectedId, vectors, view, focusId, pointer, drawing, control }` —
 *   `vectors` is the per-arrow map straight from the picker, `drawing` is a wall
 *   being dragged out right now, and `pointer` is where the cursor is in world
 *   metres.
 */
export function renderScene(world, {
  selectedId = null,
  vectors = {},
  view = {},
  focusId = 'main',
  pointer = null,
  drawing = null,
  control = null,
  pressed = false,
  viewHeight = null,
  pull = null,
  picked = null,
  media = null,
  unit = 1,
} = {}) {
  /*
   * Set first, before any drawing or framing, because everything below reads
   * it. A height is clamped to something sane rather than trusted: a stage
   * measured mid-transition can be a few pixels tall, and a canvas 6 units
   * high would put every label on top of every other.
   */
  /*
   * Canvas units per screen pixel. The canvas is a fixed width however wide
   * the screen, so anything that must read at a set size on screen — the
   * small print at the edges — is sized by this rather than in canvas units,
   * which made it tiny on a phone and large on a desktop, and drift apart.
   */
  PX = unit > 0 ? unit : 1;
  horizon = null;
  mediaLine = null;
  VIEW_H = Number.isFinite(viewHeight)
    ? Math.round(Math.min(4000, Math.max(160, viewHeight)))
    : DEFAULT_VIEW_H;

  const root = svg('svg', {
    viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
    role: 'img',
    'aria-label': 'The bench',
    class: 'scene',
  });

  /*
   * A planet is excluded from the framing.
   *
   * This is what makes the fourth step work. The camera frames the small object
   * and a window around it; the planet is drawn through that window at whatever
   * size it is. Grow the planet and the small object stays exactly the same on
   * screen while the curvature under it flattens — which is the entire point,
   * and would be impossible if the camera tried to fit both.
   */
  const planets = world.bodies.filter((b) => b.kind === 'planet');
  const ordinary = world.bodies.filter((b) => b.kind !== 'planet');
  const cam = sceneCamera(world, focusId, view);

  /*
   * Whether the scene has a "down" in it.
   *
   * Everything that has an up and a down — a car on its wheels, a balloon with
   * its neck below it — is drawn side-on when there is a field, and from above
   * when there is not. A car in deep space seen from the side, apparently
   * driving along nothing, would be a picture of a situation that does not
   * exist.
   */
  const topDown = !world.ground && Math.abs(world.env?.field?.y ?? 0) < 1e-9;

  /*
   * The planet's body goes under the grid, its surface line and its words over
   * it. All of it under, and the grid ran across the surface and the text.
   */
  const planetGroups = planets.map((planet) => drawPlanet(cam, planet, world.env?.surfaceFluid?.id || world.ground?.tint));
  for (const g of planetGroups) root.appendChild(g);
  if (view.showGrid !== false) root.appendChild(drawGrid(cam, view.grid));
  for (const g of planetGroups) {
    for (const top of [...g.querySelectorAll('.scene__planet-edge')]) root.appendChild(top);
  }
  if (world.ground) root.appendChild(drawGround(cam, world.ground));
  // The water goes on after the bed, so the strip sits between the surface
  // and the ground rather than over it.
  if (world.env?.surfaceFluid) root.appendChild(drawLiquid(cam, world.env, world.ground));
  if (media && world.ground) {
    const named = drawMedia(cam, world, media);
    if (named) root.appendChild(named);
  }
  /*
   * The altitudes worth knowing, when the view is tall enough to hold them.
   *
   * A rocket climbing four hundred kilometres passes Everest, the airliners,
   * the edge of space and the ISS, and without them the screen is a dot going
   * up an empty gradient. Only drawn when the scene is high enough for them to
   * mean something — on a two-metre drop they are noise.
   */
  if (view.showMarks !== false && world.ground) {
    const marks = drawAltitudeMarks(cam, world.ground.y);
    if (marks) root.appendChild(marks);
  }
  if (pull) root.appendChild(drawPull(cam, pull));
  if (world.walls?.length) {
    root.appendChild(drawWalls(cam, world.walls, picked?.kind === 'wall' ? picked.index : -1));
  }
  if (drawing) root.appendChild(drawPending(cam, drawing));
  if (world.cannons?.length) {
    root.appendChild(drawCannons(cam, world.cannons, picked?.kind === 'cannon' ? picked.index : -1));
  }

  // Trails go under the bodies, so an object is never hidden by its own path.
  if (view.showTrail !== false) {
    for (const b of ordinary) root.appendChild(drawTrail(cam, b));
  }

  const labels = [];

  // Anything non-finite is skipped rather than emitted: `cx="NaN"` empties the
  // whole drawing with no explanation, and the banner is a better explanation.
  for (const b of ordinary) {
    if (Number.isFinite(b.pos.x) && Number.isFinite(b.pos.y)) {
      root.appendChild(drawBody(cam, b, b.id === selectedId, topDown, labels));
    }
  }

  if (control) root.appendChild(drawControl(cam, world, control, pointer, pressed));

  // Arrows go on top of everything: they are the point of the drawing.
  const movable = ordinary.filter((b) => !b.fixed && !b.projectile);
  const crowded = movable.length > CROWD_LIMIT;
  root.appendChild(drawVectors(world, cam, {
    vectors, view, ordinary, labels,
    // On a crowded bench the numbers follow the selection rather than covering
    // everything at once.
    labelIds: crowded ? new Set([selectedId, focusId].filter(Boolean)) : null,
  }));

  if (crowded && view.showValues !== false) {
    root.appendChild(svg('text', {
      x: 8, y: VIEW_H - 22, fill: 'var(--text-faint)', 'font-size': 10,
    }, `${movable.length} objects — values are shown for the selected one; the rest keep their arrows`));
  }

  /*
   * Every label on the drawing is placed last, together.
   *
   * Nine arrows leaving one object put nine pieces of text inside eighty pixels
   * of each other, and several of those arrows are near-parallel by
   * construction — weight and the normal force are exactly opposite on a
   * resting body. Placed one at a time each is correct and the set is
   * unreadable, which is worst in exactly the situations the arrows exist to
   * explain. Collecting them and resolving the collisions once is the only way
   * a label can know what else is already there.
   */
  root.appendChild(drawLabels(labels));

  /*
   * How high the object is, in the top corner, where there is something for it
   * to be high above.
   *
   * A number that is on screen all the time and never moves is worth more than
   * one buried in a panel below the fold: how far up it is now is the question
   * a drop is about, and it is the one thing the drawing itself cannot show,
   * because the camera keeps re-framing and takes the sense of scale with it.
   *
   * Nothing is shown in deep space with no world in it, where an elevation
   * would be a height above an origin nobody chose.
   */
  const up = elevation(world, selectedId || focusId);
  if (up !== null && Number.isFinite(up)) {
    root.appendChild(svg('text', {
      x: 8, y: 16, fill: 'var(--text-dim)', 'font-size': 11,
      class: 'scene__elevation',
    }, `elevation ${fmtLength(Math.max(0, up))}`));
  }

  return root;
}

/**
 * The camera this world is drawn through.
 *
 * Exported because the drawing is also an input surface: a wall dragged out on
 * it, and a pointer the object is being towed towards, both need pixels turned
 * back into metres. Two cameras computed from the same rules would agree until
 * one of them was changed, and a wall landing a little away from where it was
 * drawn is a maddening bug to find. There is one.
 */
/**
 * A box of the panel's own shape, centred where the reader put it.
 *
 * Given the same aspect ratio as the usable canvas, so `createCamera`'s two
 * fitting scales come out equal and the width asked for is the width drawn.
 */
export function manualBox({ cx, cy, span }) {
  const usableW = VIEW_W - SCENE_PADDING * 2;
  const usableH = VIEW_H - SCENE_PADDING * 2;
  const width = Math.max(1e-6, span);
  const height = width * (usableH / usableW);
  return {
    minX: cx - width / 2,
    maxX: cx + width / 2,
    minY: cy - height / 2,
    maxY: cy + height / 2,
  };
}

/** The centre and width of a box, for handing back to a manual view. */
export const boxView = (box) => ({
  cx: (box.minX + box.maxX) / 2,
  cy: (box.minY + box.maxY) / 2,
  span: Math.max(1e-6, box.maxX - box.minX),
});

/**
 * The smallest window the automatic framing will settle into, given what is on
 * the bench.
 *
 * A fixed six-metre floor is right for a car and absurd for a twelve-centimetre
 * robot, which it draws seventeen pixels wide with a great deal of empty room
 * around it. Twenty-four times the largest object keeps the default scene
 * exactly as it was — the half-metre sphere it opens with lands on six metres
 * to the digit — and tightens from there for anything smaller. The margin has
 * to come down with it, or half a metre of padding swamps the robot on its own.
 */
function benchFloor(bodies) {
  let biggest = 0;
  for (const b of bodies) {
    biggest = Math.max(biggest, b.radius || 0, (b.width || 0) / 2, (b.height || 0) / 2);
  }
  if (!(biggest > 0)) return {};
  const width = Math.min(6, Math.max(0.01, biggest * 24));
  return { minWidth: width, minHeight: width / 2, margin: Math.min(0.5, biggest * 2) };
}

export function sceneCamera(world, focusId = 'main', view = null) {
  const planets = world.bodies.filter((b) => b.kind === 'planet');
  const ordinary = world.bodies.filter((b) => b.kind !== 'planet');
  const focus = ordinary.find((b) => b.id === focusId) || ordinary[0];

  /*
   * Cannon shots are drawn but do not decide the framing.
   *
   * A shot fired hard is off the side of the bench in half a second, and a
   * camera that kept it in view would zoom out until the experiment was a dot —
   * exactly backwards, since the shot is the least interesting thing on screen
   * once it has left. It is allowed to leave.
   */
  const framing = ordinary.filter((b) => !b.projectile);
  const box = planets.length && focus
    ? windowAround(focus, framing.length ? framing : ordinary, planets)
    : withWalls(
      boundsFor(framing.length ? framing : ordinary, {
        ground: world.ground,
        ...benchFloor(framing.length ? framing : ordinary),
      }),
      world.walls, world.cannons,
    );

  /*
   * Three ways of framing, not two.
   *
   *   auto    fits whatever is on the bench, re-fitting as it moves
   *   manual  a fixed window, held wherever it was put
   *   follow  the reader's zoom, kept, centred on the object being watched
   *
   * `follow` exists because Home used to mean "give up my zoom and fit
   * everything again", which is the wrong trade when the reason for zooming in
   * was to watch one object closely. Losing the framing to recover the centre
   * meant zooming back in every time the object drifted off the edge.
   */
  const framed = view?.camera?.mode === 'manual'
    ? manualBox(view.camera)
    : (view?.camera?.mode === 'follow' && focus
      ? manualBox({ cx: focus.pos.x, cy: focus.pos.y, span: view.camera.span })
      : box);
  return createCamera({
    world: framed, viewWidth: VIEW_W, viewHeight: VIEW_H, padding: SCENE_PADDING,
  });
}

/** What the automatic framing would be, for Home and for entering manual mode. */
export function autoView(world, focusId = 'main') {
  return boxView(sceneCamera(world, focusId).world);
}

/**
 * A window around the object, a few object-widths across.
 *
 * Deliberately tied to the object's own size rather than to the scene, so that
 * growing a planet from a boulder to Jupiter changes nothing about how big the
 * object looks. That constancy is what the comparison rests on.
 */
function windowAround(focus, all, planets = []) {
  const size = Math.max(focus.radius * 2, focus.width || 0, 0.05);
  const half = Math.max(size * 5, 1.2);
  let minX = focus.pos.x - half;
  let maxX = focus.pos.x + half;
  let minY = focus.pos.y - half * 0.55;
  let maxY = focus.pos.y + half * 0.7;

  // The surface the object is heading for has to be in shot. Watching something
  // fall towards a ground you cannot see is not watching it fall.
  for (const planet of planets) {
    const surface = planet.pos.y + planet.radius;
    if (Number.isFinite(surface)) minY = Math.min(minY, surface - half * 0.25);
  }

  // Any other ordinary body still has to fit.
  for (const b of all) {
    const rad = Math.max(b.radius || 0, (b.width || 0) / 2);
    minX = Math.min(minX, b.pos.x - rad);
    maxX = Math.max(maxX, b.pos.x + rad);
    minY = Math.min(minY, b.pos.y - rad);
    maxY = Math.max(maxY, b.pos.y + rad);
  }
  return { minX, maxX, minY, maxY };
}

/** Walls and cannons are part of the scene, so the framing has to include them. */
function withWalls(box, walls, cannons) {
  let out = box;
  const wb = wallBounds(walls);
  if (wb) {
    out = {
      minX: Math.min(out.minX, wb.minX - 0.3),
      maxX: Math.max(out.maxX, wb.maxX + 0.3),
      minY: Math.min(out.minY, wb.minY - 0.3),
      maxY: Math.max(out.maxY, wb.maxY + 0.3),
    };
  }
  for (const c of cannons || []) {
    out = {
      minX: Math.min(out.minX, c.x - 0.6),
      maxX: Math.max(out.maxX, c.x + 0.6),
      minY: Math.min(out.minY, c.y - 0.6),
      maxY: Math.max(out.maxY, c.y + 0.6),
    };
  }
  return out;
}

/* --------------------------------------------------------------- ground -- */

/**
 * A world, drawn honestly at whatever size it is.
 *
 * Small enough to fit and it is a circle. Too big and it is the arc of its
 * surface crossing the window — and as it grows, that arc straightens, until at
 * planetary size the sag across a two-metre window is far below a pixel and
 * "the ground" is simply flat. Nothing switches over; the geometry does it.
 */
/** A material's tone, or the plain colour when there is no material to show. */
const tone = (id, plain) => (id ? `var(--mat-${id})` : plain);

function drawPlanet(cam, planet, tint = null) {
  const ink = tone(tint, 'var(--ground)');
  const group = svg('g', { class: 'scene__planet' });
  const box = visibleWorld(cam);
  const centre = toScreen(cam, planet.pos);
  const radiusPx = toPixels(cam, planet.radius);

  /*
   * A circle only while a circle fits.
   *
   * The test used to be a fixed radius, generously large, and a world a few
   * hundred pixels across therefore got a circle that ran a thousand pixels
   * past every edge of the canvas — with its label placed at the centre, which
   * by then was off the bottom of the drawing entirely. Invisible on screen,
   * because SVG clips to its viewBox; very visible in an export, and it breaks
   * any measurement of whether the drawing fits its own frame.
   *
   * The arc branch below is not a fallback for "too big to draw". It is the
   * correct picture of a surface crossing the view at any radius, and the sag
   * it draws is the true sag. So the honest test is simply whether the circle
   * is inside the canvas, and if it is not, the arc is what should have been
   * drawn all along.
   */
  const fitsAsCircle = radiusPx < VIEW_W * 3
    && centre.x - radiusPx >= -2 && centre.x + radiusPx <= VIEW_W + 2
    && centre.y - radiusPx >= -2 && centre.y + radiusPx <= VIEW_H + 2;

  if (fitsAsCircle) {
    group.appendChild(svg('circle', {
      cx: r(centre.x), cy: r(centre.y), r: r(radiusPx),
      fill: ink, 'fill-opacity': 0.28,
    }));
    group.appendChild(svg('circle', {
      class: 'scene__planet-edge',
      cx: r(centre.x), cy: r(centre.y), r: r(radiusPx),
      fill: 'none', stroke: ink, 'stroke-width': 2.5,
    }));
    // Only where there is a centre on screen to write it at.
    if (radiusPx > 26 && centre.y > 10 && centre.y < VIEW_H - 10) {
      group.appendChild(svg('text', {
        class: 'scene__planet-edge',
        x: r(centre.x), y: r(centre.y + 5), 'text-anchor': 'middle',
        fill: 'var(--text-dim)', 'font-size': 12, 'font-weight': 600,
      }, planet.label || ''));
    }
    return group;
  }

  /*
   * Too big to draw as a circle: draw the piece of it we can see, exactly.
   *
   * Sampled across the view from the planet's own centre, not from the middle
   * of the view. A curve drawn as if the top of the planet were wherever the
   * view happens to be centred put the highest point under the pointer after
   * a wheel zoom, and the object, which sits on the real top, appeared to
   * float. The sag at each sample is dx² / (R + √(R² − dx²)), which is
   * R − √(R² − dx²) rearranged so it stays accurate when it is a millionth of
   * a metre on a radius of six thousand kilometres. Both edges are sampled, so
   * a planet bigger than the view but with its far side on screen is still the
   * right shape, and the exact limb is added wherever it is in view.
   */
  const span = box.maxX - box.minX;
  const sag = horizonSag(planet.radius, span);
  const R = planet.radius;
  const xs = [];
  const N = 160;
  for (let i = 0; i <= N; i += 1) xs.push(box.minX + (span * i) / N);
  for (const limb of [planet.pos.x - R, planet.pos.x + R]) {
    if (limb > box.minX && limb < box.maxX) xs.push(limb);
  }
  xs.sort((p, q) => p - q);
  const top = [];
  const bottom = [];
  for (const x of xs) {
    const dx = x - planet.pos.x;
    if (Math.abs(dx) > R) continue;
    const half = Math.sqrt(Math.max(0, R * R - dx * dx));
    const down = (dx * dx) / (R + half);
    const t = toScreen(cam, { x, y: planet.pos.y + R - down });
    const u = toScreen(cam, { x, y: planet.pos.y - half });
    top.push([r(t.x), r(clampY(t.y))]);
    bottom.push([r(u.x), r(clampY(u.y))]);
  }
  // Entirely out of shot: nothing to draw, and nothing to write about it.
  if (top.length < 2 || top.every(([, y]) => y >= VIEW_H) || bottom.every(([, y]) => y <= 0)) return group;

  const line = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  const back = bottom.slice().reverse().map(([x, y]) => `L ${x} ${y}`).join(' ');
  group.appendChild(svg('path', {
    d: `${line(top)} ${back} Z`,
    fill: ink, 'fill-opacity': 0.22,
  }));
  /*
   * The outline only where it is on screen. A sample off the top or bottom is
   * pinned to that edge for the fill, and stroking those would rule a line
   * along the edge of the picture.
   */
  const onScreen = ([, y]) => y > 0 && y < VIEW_H;
  const visible = (pts) => {
    const runs = [];
    let run = [];
    pts.forEach((pt, i) => {
      if (onScreen(pt) || onScreen(pts[i - 1] || pt) || onScreen(pts[i + 1] || pt)) run.push(pt);
      else if (run.length) { runs.push(run); run = []; }
    });
    if (run.length) runs.push(run);
    return runs.filter((x) => x.length > 1).map(line).join(' ');
  };
  for (const d of [visible(top), visible(bottom)]) {
    if (!d) continue;
    group.appendChild(svg('path', {
      class: 'scene__planet-edge',
      d, fill: 'none', stroke: ink, 'stroke-width': 2.5, 'stroke-linejoin': 'round',
    }));
  }
  /*
   * The sag, short: the planet's name and the one number that changes as you
   * zoom. Interactive shows it as a chip that explains itself when tapped; this
   * line is what the page layout and an exported picture carry.
   */
  horizon = { label: planet.label || 'World', name: planet.name || planet.label || 'The world', radius: planet.radius, sag };
  group.appendChild(svg('text', {
    class: 'scene__planet-edge scene__sag',
    x: r(EDGE * PX), y: r(VIEW_H - 30 * PX), fill: 'var(--text-faint)',
    'font-size': r(11 * PX), 'font-weight': 600,
  }, horizonText(horizon)));

  return group;
}

/** Inset of the small print from the left edge, in screen pixels. */
const EDGE = 12;
let PX = 1;
let horizon = null;
let mediaLine = null;

/** Where the surface line crosses the left edge this frame, in canvas units, or null. */
export const mediaLineY = () => mediaLine;

/** The planet under the bench this frame, if its horizon is drawn: name, radius, sag. */
export const horizonFacts = () => horizon;

/** "Earth · sag 3.63 µm" */
export const horizonText = (h) => `${h.label} · sag ${h.sag < 1e-9 ? 'too small to measure' : formatBig(h.sag)}`;

export const formatBig = (metres) => {
  if (metres >= 1e6) return `${Math.round(metres / 1000).toLocaleString('en-GB')} km`;
  if (metres >= 1000) return `${(metres / 1000).toPrecision(3)} km`;
  if (metres >= 0.1) return `${metres.toPrecision(3)} m`;
  if (metres >= 1e-3) return `${(metres * 1e3).toPrecision(3)} mm`;
  if (metres >= 1e-6) return `${(metres * 1e6).toPrecision(3)} µm`;
  if (metres >= 1e-9) return `${(metres * 1e9).toPrecision(3)} nm`;
  return `${metres.toExponential(2)} m`;
};

function drawGrid(cam, override = 'auto') {
  const group = svg('g', { class: 'scene__grid', 'aria-hidden': 'true' });
  const { xs, ys, step, box } = gridLines(cam, override === 'auto' ? null : override);
  for (const x of xs) {
    const a = toScreen(cam, { x, y: box.minY });
    const b = toScreen(cam, { x, y: box.maxY });
    group.appendChild(svg('line', { x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y), stroke: 'var(--grid)', 'stroke-width': 1 }));
  }
  for (const y of ys) {
    const a = toScreen(cam, { x: box.minX, y });
    const b = toScreen(cam, { x: box.maxX, y });
    group.appendChild(svg('line', { x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y), stroke: 'var(--grid)', 'stroke-width': 1 }));
  }
  group.appendChild(svg('text', {
    x: r(EDGE * PX), y: r(VIEW_H - 10 * PX), fill: 'var(--text-faint)', 'font-size': r(11 * PX),
  }, `grid: ${fmtLength(step)}`));
  return group;
}

/**
 * A world whose surface is a liquid.
 *
 * The same shape as the ground it replaces — everything below a line is
 * filled — and deliberately in the drag colour rather than the ground one,
 * because it is the same substance the drag arrow is about. The fill is
 * heavier than the ground's, since a liquid is something you are *in* rather
 * than something you are on.
 */
/**
 * What is above the surface line and what is below it, named, at the left.
 *
 * The drawing shows a line and a tint and leaves the reader to remember which
 * fluid they chose for which side. "Air" just above the line and "Water" just
 * below it say it where the line is, which is the one place anybody looks
 * when wondering why a thing floats.
 *
 * Placed against the left edge rather than in a legend, so each word sits on
 * the side it describes; and only while the line is on screen.
 *
 * @param {{above:string, below:string}} media
 */
function drawMedia(cam, world, media) {
  /*
   * Sized in screen pixels, not canvas units. The canvas is 880 units wide
   * however wide the screen is, so on a 375 px phone an 11-unit word is under
   * five pixels tall. `media.unit` is canvas units per screen pixel, measured
   * by the caller, so these read at 12 px everywhere.
   */
  const u = PX;
  const box = visibleWorld(cam);
  const x = box.minX;
  const lineY = world.env?.surfaceFluid
    ? world.env.surfaceY ?? 0
    : world.ground.y + x * Math.tan(((world.ground.slopeDeg || 0) * Math.PI) / 180);
  const y = toScreen(cam, { x, y: lineY }).y;
  if (!(y > 18 * u && y < VIEW_H - 18 * u)) return null;
  mediaLine = y;

  const group = svg('g', { class: 'scene__media', 'aria-hidden': 'true' });
  const word = (text, at) => svg('text', {
    x: r(EDGE * u), y: r(at), fill: 'var(--text-dim)', 'font-size': r(12 * u), 'font-weight': 600,
    'paint-order': 'stroke', stroke: 'var(--bg)', 'stroke-width': r(3 * u), 'stroke-linejoin': 'round',
  }, text);
  if (media.above) group.appendChild(word(media.above, y - 6 * u));
  if (media.below) group.appendChild(word(media.below, y + 16 * u));
  return group;
}

function drawLiquid(cam, env, ground) {
  const group = svg('g', { class: 'scene__liquid' });
  const y = clampY(toScreen(cam, { x: 0, y: env.surfaceY ?? 0 }).y);
  /*
   * Down to the bed, not to the bottom of the picture.
   *
   * A lake has a floor, and painting the water past it would put water over
   * the ground the object is resting on.
   */
  const bed = ground ? clampY(toScreen(cam, { x: 0, y: ground.y }).y) : VIEW_H;

  group.appendChild(svg('rect', {
    x: 0, y: r(y), width: VIEW_W, height: r(Math.max(0, bed - y)),
    fill: tone(env.surfaceFluid?.id, 'var(--force-drag)'), 'fill-opacity': 0.16,
  }));
  group.appendChild(svg('line', {
    x1: 0, y1: r(y), x2: VIEW_W, y2: r(y),
    stroke: tone(env.surfaceFluid?.id, 'var(--force-drag)'), 'stroke-width': 2.5,
  }));
  return group;
}

/**
 * Altitude lines, and the ISS at the height it actually flies.
 *
 * The station is drawn to scale, which for a 109 m truss at a zoom that holds
 * 400 km is about a third of a pixel — so it is drawn at a legible minimum
 * and *labelled with its real size*, because a picture that silently lies
 * about scale is worse than one that admits it. The line it sits on is at the
 * true altitude, and that is the part a reader is reading off.
 */
function drawAltitudeMarks(cam, groundY) {
  const box = visibleWorld(cam);
  const top = box.maxY - groundY;
  // Nothing to say until the view is taller than the weather.
  if (!(top > 9000)) return null;

  const group = svg('g', { class: 'scene__marks' });
  const showing = LANDMARKS.filter((m) => m.at > box.minY - groundY && m.at < top);
  // A screen full of lines teaches less than four of them.
  const step = Math.max(1, Math.ceil(showing.length / 5));
  const picked = showing.filter((m, i) => i % step === 0 || m.at === ISS_ALTITUDE);

  for (const mark of picked) {
    const y = toScreen(cam, { x: 0, y: groundY + mark.at }).y;
    if (y < 10 || y > VIEW_H - 10) continue;

    group.appendChild(svg('line', {
      x1: 0, y1: r(y), x2: VIEW_W, y2: r(y),
      stroke: 'var(--text-faint)', 'stroke-width': 1,
      'stroke-dasharray': '4 6', 'stroke-opacity': 0.5,
    }));
    group.appendChild(svg('text', {
      x: 8, y: r(y - 4), fill: 'var(--text-faint)', 'font-size': 10,
    }, `${fmtLength(mark.at)} \u00b7 ${mark.name}`));

    if (mark.at === ISS_ALTITUDE) group.appendChild(drawStation(cam, y));
  }
  return group;
}

/**
 * The station, side on: a truss with two pairs of solar wings.
 *
 * Its real span is 109 m across the arrays. At any zoom that shows the whole
 * climb that is far under a pixel, so it is drawn at a readable size with the
 * true figure in the label beside it — the altitude is to scale, the station
 * is a symbol, and the label says which is which.
 */
function drawStation(cam, y) {
  const g = svg('g', { class: 'scene__iss' });
  const x = VIEW_W * 0.72;
  const stroke = { stroke: 'var(--text-dim)', 'stroke-width': 1.4, fill: 'none' };

  // The truss, and the modules along it.
  g.appendChild(svg('line', { x1: r(x - 26), y1: r(y), x2: r(x + 26), y2: r(y), ...stroke }));
  g.appendChild(svg('rect', {
    x: r(x - 7), y: r(y - 3), width: 14, height: 6, rx: 2,
    fill: 'var(--panel-3)', stroke: 'var(--text-dim)', 'stroke-width': 1.2,
  }));
  // Four arrays, in the two pairs they actually come in.
  for (const dx of [-20, -12, 12, 20]) {
    g.appendChild(svg('rect', {
      x: r(x + dx - 3), y: r(y - 9), width: 6, height: 18,
      fill: 'var(--accent-soft)', stroke: 'var(--accent-strong)', 'stroke-width': 1,
    }));
  }
  g.appendChild(svg('text', {
    x: r(x + 32), y: r(y + 4), fill: 'var(--text-faint)', 'font-size': 9,
  }, '109 m across \u2014 drawn larger to be visible'));
  return g;
}

function drawGround(cam, ground) {
  const group = svg('g', { class: 'scene__ground' });
  const rad = (ground.slopeDeg * Math.PI) / 180;
  const tan = Math.tan(rad);
  const box = visibleWorld(cam);
  const a = { x: 0, y: clampY(toScreen(cam, { x: box.minX, y: ground.y + box.minX * tan }).y) };
  const b = { x: VIEW_W, y: clampY(toScreen(cam, { x: box.maxX, y: ground.y + box.maxX * tan }).y) };

  group.appendChild(svg('path', {
    d: `M ${r(a.x)} ${r(a.y)} L ${r(b.x)} ${r(b.y)} L ${r(b.x)} ${VIEW_H} L ${r(a.x)} ${VIEW_H} Z`,
    fill: tone(ground.tint, 'var(--ground)'), 'fill-opacity': 0.18,
  }));
  group.appendChild(svg('line', {
    x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y),
    stroke: tone(ground.tint, 'var(--ground)'), 'stroke-width': 2.5,
  }));

  if (Math.abs(ground.slopeDeg) > 0.5) {
    group.appendChild(svg('text', {
      x: r(VIEW_W / 2), y: r(Math.min(VIEW_H - 6, Math.max(14, (a.y + b.y) / 2 + 22))),
      fill: 'var(--text-faint)', 'font-size': 11, 'text-anchor': 'middle',
    }, `${fmtFixed(Math.abs(ground.slopeDeg), 0)}° slope`));
  }
  return group;
}

/* ---------------------------------------------------------------- walls -- */

/**
 * Drawn obstacles.
 *
 * Ends are marked, because a segment having ends is the whole difference
 * between a wall and a floor: a body rolls off the end of one and not the
 * other, and a learner watching it happen should be able to see where the end
 * was.
 */
function drawWalls(cam, walls, picked = -1) {
  const group = svg('g', { class: 'scene__walls' });
  walls.forEach((w, i) => {
    const a = toScreen(cam, { x: w.x1, y: w.y1 });
    const b = toScreen(cam, { x: w.x2, y: w.y2 });
    if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return;
    /*
     * Selected: the same stroke again underneath, wide and in the accent colour,
     * so the wall itself is unchanged and simply sits in a glow. Anything that
     * can be selected has to look selected, or the next tap is a guess.
     */
    if (i === picked) {
      const halo = wallStroke(cam, w, a, b);
      halo.setAttribute('stroke', 'var(--accent-strong)');
      halo.setAttribute('stroke-width', '12');
      halo.setAttribute('stroke-opacity', '0.35');
      halo.setAttribute('class', 'scene__picked');
      group.appendChild(halo);
    }
    group.appendChild(wallStroke(cam, w, a, b));
    for (const end of [a, b]) {
      group.appendChild(svg('circle', {
        cx: r(end.x), cy: r(end.y), r: 3.2, fill: tone(w.material, 'var(--wall)'), 'fill-opacity': 0.9,
      }));
    }
  });
  return group;
}

/**
 * One wall, straight or curved, as a single stroke.
 *
 * A curved wall is one SVG arc rather than a chain of short lines: the browser
 * draws the true circle, so it stays smooth at any zoom and the export is a
 * curve rather than a polygon pretending to be one.
 *
 * The sweep flag is inverted against the world's sense of rotation, because
 * screen y points down and world y points up — the renderer's single y-flip,
 * showing up here as it does everywhere else.
 */
function wallStroke(cam, w, a, b) {
  const ink = {
    stroke: tone(w.material, 'var(--wall)'), 'stroke-width': 6, 'stroke-linecap': 'round',
    'stroke-opacity': 0.85, fill: 'none',
  };
  const arc = arcOf(w);
  if (!arc) {
    return svg('line', { x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y), ...ink });
  }
  const radius = toPixels(cam, arc.radius);
  const large = arc.sweep > Math.PI ? 1 : 0;
  const sweep = arc.dir > 0 ? 0 : 1;
  if (!Number.isFinite(radius) || radius <= 0) {
    return svg('line', { x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y), ...ink });
  }
  return svg('path', {
    d: `M ${r(a.x)} ${r(a.y)} A ${r(radius)} ${r(radius)} 0 ${large} ${sweep} ${r(b.x)} ${r(b.y)}`,
    ...ink,
  });
}

/** The wall currently being dragged out, before the mouse has been let go. */
/**
 * The throw being aimed: a line from the object to the finger, with a head.
 *
 * Drawn in the velocity colour and at the length actually drawn, because that
 * is what the gesture means — the arrow you draw is the arrow it leaves along.
 * An arrow scaled to some other rule would be a different promise from the one
 * the hand is making.
 */
function drawPull(cam, pull) {
  const group = svg('g', { class: 'scene__pull' });
  const a = toScreen(cam, pull.from);
  const b = toScreen(cam, pull.to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (length < 2) return group;

  group.appendChild(svg('line', {
    x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y),
    stroke: 'var(--vec-velocity)', 'stroke-width': 3, 'stroke-linecap': 'round',
  }));
  const head = arrowHead(b.x, b.y, dx / length, dy / length, 11);
  group.appendChild(svg('path', { d: head, fill: 'var(--vec-velocity)' }));
  group.appendChild(svg('circle', {
    cx: r(a.x), cy: r(a.y), r: 3.5, fill: 'var(--vec-velocity)',
  }));
  if (pull.label) {
    group.appendChild(svg('text', {
      x: r(b.x + (dx > 0 ? 10 : -10)), y: r(b.y - 10),
      'text-anchor': dx > 0 ? 'start' : 'end',
      fill: 'var(--vec-velocity)', 'font-size': 12, 'font-weight': 600,
    }, pull.label));
  }
  return group;
}

function drawPending(cam, drawing) {
  const group = svg('g', { class: 'scene__pending' });
  const a = toScreen(cam, drawing.from);
  const b = toScreen(cam, drawing.to);
  if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return group;
  group.appendChild(svg('line', {
    x1: r(a.x), y1: r(a.y), x2: r(b.x), y2: r(b.y),
    stroke: 'var(--accent-strong)', 'stroke-width': 4,
    'stroke-linecap': 'round', 'stroke-dasharray': '8 5',
  }));
  const metres = Math.hypot(drawing.to.x - drawing.from.x, drawing.to.y - drawing.from.y);
  const angle = (Math.atan2(drawing.to.y - drawing.from.y, drawing.to.x - drawing.from.x) * 180) / Math.PI;
  group.appendChild(svg('text', {
    x: r((a.x + b.x) / 2), y: r((a.y + b.y) / 2 - 10), 'text-anchor': 'middle',
    fill: 'var(--accent-strong)', 'font-size': 11, 'font-weight': 600,
  }, `${fmtFixed(metres, 2)} m at ${fmtFixed(angle, 0)}°`));
  return group;
}

/**
 * A cannon: a base and a barrel pointing the way it will fire.
 *
 * Drawn at a fixed pixel size rather than in metres. A cannon is a piece of
 * apparatus, not an object in the experiment — it has no mass, takes part in
 * nothing, and scaling it with the scene would make it either invisible or the
 * biggest thing on the bench.
 */
function drawCannons(cam, cannons, picked = -1) {
  const group = svg('g', { class: 'scene__cannons' });
  cannons.forEach((c, i) => {
    const at = toScreen(cam, { x: c.x, y: c.y });
    if (!Number.isFinite(at.x) || !Number.isFinite(at.y)) return;
    // Selected: a ring in the accent colour, wide enough to read at a glance.
    if (i === picked) {
      group.appendChild(svg('circle', {
        cx: r(at.x), cy: r(at.y), r: 22, class: 'scene__picked',
        fill: 'var(--accent-strong)', 'fill-opacity': 0.12,
        stroke: 'var(--accent-strong)', 'stroke-width': 3,
      }));
    }
    // World y is up, screen y is down: the flip, applied once, here.
    const rad = (-c.angleDeg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    group.appendChild(svg('line', {
      x1: r(at.x), y1: r(at.y), x2: r(at.x + dx * 26), y2: r(at.y + dy * 26),
      stroke: 'var(--cannon)', 'stroke-width': 8, 'stroke-linecap': 'round',
    }));
    group.appendChild(svg('circle', {
      cx: r(at.x), cy: r(at.y), r: 7,
      fill: 'var(--cannon)', stroke: 'var(--panel)', 'stroke-width': 2,
    }));
    group.appendChild(svg('path', {
      d: arrowHead(at.x + dx * 30, at.y + dy * 30, dx, dy, 7),
      fill: 'var(--cannon)', stroke: 'var(--cannon)', 'stroke-width': 1,
    }));
  });
  return group;
}

/**
 * The aim: where the pointer is from the object, and whether it is firing.
 *
 * Drawn whether or not the button is held, because you aim first and press
 * second — an arrow that only appeared once the force did would leave nothing
 * to aim with. Faint and dashed while it is only an aim; solid, and joined by
 * the ordinary control-force arrow, once it is doing something. The difference
 * between the two states is the whole point of a control you hold down.
 */
function drawControl(cam, world, control, pointer, pressed) {
  const group = svg('g', { class: 'scene__control' });
  if (control.mode !== 'mouse' || !pointer) return group;
  const body = world.bodies.find((b) => b.id === control.targetId);
  if (!body || !Number.isFinite(body.pos.x)) return group;

  const a = toScreen(cam, body.pos);
  const b = toScreen(cam, pointer);
  if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return group;

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (!(length > 1)) return group;
  const ux = dx / length;
  const uy = dy / length;

  // The shaft stops short of the ring, so the arrowhead sits in the gap rather
  // than through the target.
  const tipX = b.x - ux * 9;
  const tipY = b.y - uy * 9;

  group.appendChild(svg('line', {
    x1: r(a.x), y1: r(a.y), x2: r(tipX), y2: r(tipY),
    stroke: 'var(--force-control)',
    'stroke-width': pressed ? 2.5 : 1.5,
    'stroke-dasharray': pressed ? null : '4 5',
    'stroke-opacity': pressed ? 0.95 : 0.55,
  }));
  group.appendChild(svg('path', {
    d: arrowHead(tipX, tipY, ux, uy, pressed ? 10 : 7),
    fill: 'var(--force-control)', stroke: 'var(--force-control)',
    'stroke-width': 1, 'stroke-linejoin': 'round',
    'fill-opacity': pressed ? 0.95 : 0.55,
    'stroke-opacity': pressed ? 0.95 : 0.55,
  }));
  group.appendChild(svg('circle', {
    cx: r(b.x), cy: r(b.y), r: pressed ? 8 : 6,
    fill: pressed ? 'var(--force-control)' : 'none',
    'fill-opacity': pressed ? 0.2 : 0,
    stroke: 'var(--force-control)', 'stroke-width': 2,
    'stroke-opacity': pressed ? 1 : 0.6,
  }));
  return group;
}

/* --------------------------------------------------------------- bodies -- */

/**
 * The path an object has taken, clipped to what the canvas is showing.
 *
 * The clipping is not tidiness. When the camera follows the object — which it
 * does the moment there is a planet to stay in scale against — the older part
 * of the trail is left far behind, tens of thousands of pixels off the side of
 * the viewBox. On screen the browser mostly hides it; in an export it is a
 * stray line across the page, and it wrecks any measurement of whether the
 * drawing fits its own canvas.
 *
 * Points outside are dropped rather than clamped, and the line is broken where
 * it leaves — a trail bent along the edge of the frame would be a path the
 * object never took.
 */
function drawTrail(cam, body) {
  const group = svg('g', { class: 'scene__trail', 'aria-hidden': 'true' });
  if (!body.trail || body.trail.length < 2) return group;

  // Exactly the canvas, with no margin. `visibleWorld` already covers the whole
  // viewBox including its padding, so any slack here is slack *outside* the
  // drawing — which is the thing being clipped away in the first place.
  const box = visibleWorld(cam);
  const inside = (p) => Number.isFinite(p.x) && Number.isFinite(p.y)
    && p.x >= box.minX && p.x <= box.maxX
    && p.y >= box.minY && p.y <= box.maxY;

  const runs = [];
  let run = [];
  for (const p of body.trail) {
    if (inside(p)) {
      run.push(p);
    } else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);

  for (const segment of runs) {
    if (segment.length < 2) continue;
    group.appendChild(svg('polyline', {
      points: segment.map((p) => {
        const point = toScreen(cam, p);
        return `${r(point.x)},${r(point.y)}`;
      }).join(' '),
      fill: 'none', stroke: `var(--body-${body.colour % 4})`,
      'stroke-width': 1.5, 'stroke-opacity': 0.55, 'stroke-linecap': 'round',
    }));
  }
  return group;
}

/**
 * Map a shape's outline from its unit box onto the canvas.
 *
 * Done arithmetically rather than with an SVG `transform`, for two reasons.
 * A non-uniform transform scales the stroke with it, so a flat plate would have
 * a hairline top edge and a fat left one; and a transform is one more thing an
 * export has to survive. Numbers in the `d` attribute survive everything.
 *
 * The outlines use only absolute M, L and Q, so every pair of numbers after a
 * command is a coordinate — which makes the transformation a substitution
 * rather than a parser.
 */
function scalePath(d, cx, cy, width, height) {
  const tokens = d.trim().split(/[\s,]+/);
  const out = [];
  let pending = [];
  for (const token of tokens) {
    if (/^[A-Za-z]$/.test(token)) {
      out.push(token);
      pending = [];
      continue;
    }
    pending.push(Number(token));
    if (pending.length === 2) {
      out.push(r(cx + pending[0] * width), r(cy + pending[1] * height));
      pending = [];
    }
  }
  return out.join(' ');
}

/** Markings: stroked, never filled, and always the same weight. */
const marking = (d, centre, w, h, stroke) => svg('path', {
  d: scalePath(d, centre.x, centre.y, w, h),
  fill: 'none',
  stroke,
  'stroke-width': 1,
  'stroke-linejoin': 'round',
  'stroke-linecap': 'round',
  opacity: 0.65,
});

function drawBody(cam, body, selected, topDown, labels) {
  const group = svg('g', {
    // Marked, because a shot is the one thing allowed to be drawn outside the
    // canvas and anything checking that needs to be able to tell.
    class: body.projectile ? 'scene__body scene__body--shot' : 'scene__body',
    // A spent shot fades out over three seconds before it is removed. Drawn
    // here rather than animated in CSS, so an export of a paused frame shows
    // exactly what was on screen.
    opacity: body.fade < 1 ? r(Math.max(0, body.fade)) : null,
  });
  const centre = toScreen(cam, body.pos);
  const fill = `var(--body-${body.colour % 4})`;
  const stroke = selected ? 'var(--accent-strong)' : 'var(--text-dim)';
  const strokeWidth = selected ? 3 : 1.5;

  const path = body.shapeId ? outline(body.shapeId, { topDown }) : null;
  /*
   * Some shapes are a stack rather than a silhouette, and have to be painted
   * back to front.
   *
   * One path means one stroke, so a wheel tucked up behind a chassis has its
   * outline drawn straight through it and there is no telling which is in
   * front. Painting each piece with its own fill and stroke, far ones first,
   * lets the near piece's fill cover the far one's edge — which is the whole of
   * what makes a drawing read as having a front and a back.
   */
  const parts = body.shapeId ? outlineParts(body.shapeId, { topDown }) : null;
  const markings = body.shapeId ? detail(body.shapeId, { topDown }) : null;
  /*
   * Pieces that go on *after* the markings, and the markings that go on after
   * those. A wheel in front of a chassis has to cover the panel drawn on the
   * chassis, and its own spokes have to sit on the wheel rather than under it,
   * so the order is body, panel, wheel, spokes.
   */
  const front = body.shapeId ? outlineFront(body.shapeId, { topDown }) : null;
  const frontMarks = body.shapeId ? detailFront(body.shapeId, { topDown }) : null;
  const pivot = body.shapeId ? wheelPivot(body.shapeId, { topDown }) : null;

  if (path) {
    const w = Math.max(8, toPixels(cam, body.width || body.radius * 2));
    const h = Math.max(5, toPixels(cam, body.height || body.radius * 2));
    /*
     * Turned to lie along whatever it is on, and mirrored when it is going
     * left. World angles are anticlockwise with y upward and SVG's are
     * clockwise with y downward, so the sign flips here — the one place it
     * does, as with everything else in this renderer.
     *
     * A transform rather than rotated coordinates: rotation and a ±1 mirror are
     * both length-preserving, so the stroke stays the width it was asked for.
     */
    const spin = -((body.angle || 0) * 180) / Math.PI;
    const mirror = body.flip ? -1 : 1;
    group.appendChild(svg('g', {
      transform: `translate(${r(centre.x)} ${r(centre.y)}) rotate(${r(spin)}) `
        + `scale(${mirror} 1) translate(${r(-centre.x)} ${r(-centre.y)})`,
    }, [
      ...(parts || [path]).map((piece) => svg('path', {
        d: `${scalePath(piece, centre.x, centre.y, w, h)} Z`,
        fill, stroke, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round',
      })),
      /*
       * Markings on top of the outline — a panel, a sensor, a wheel hub.
       *
       * Stroked and never filled, so it reads at the size a small object is
       * usually drawn at, and skipped below forty pixels: a panel, two sensor
       * eyes and a wheel rim inside thirty pixels is a smudge that makes the
       * shape harder to recognise rather than easier.
       */
      markings && w >= 40 ? marking(markings, centre, w, h, stroke) : null,
      // The front pieces, painted over those markings.
      ...(front || []).map((piece) => svg('path', {
        d: `${scalePath(piece, centre.x, centre.y, w, h)} Z`,
        fill, stroke, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round',
      })),
      /*
       * And the wheel's own spokes, turned by how far it has rolled.
       *
       * A rim is a circle and a circle looks the same however far it has
       * turned, so without these a wheeled thing slides along looking locked.
       * `spin` is the same s/R the sphere's single spoke uses.
       */
      frontMarks && w >= 40
        ? svg('g', {
          transform: pivot
            ? `rotate(${r(-((body.spin || 0) * 180) / Math.PI)} `
              + `${r(centre.x + pivot.x * w)} ${r(centre.y + pivot.y * h)})`
            : null,
        }, marking(frontMarks, centre, w, h, stroke))
        : null,
    ].filter(Boolean)));
  } else if (body.kind === 'ball' || !body.shapeId) {
    const radius = Math.max(4, toPixels(cam, body.radius));
    group.appendChild(svg('circle', {
      cx: r(centre.x), cy: r(centre.y), r: r(radius), fill, stroke, 'stroke-width': strokeWidth,
    }));
    // A spoke, so a rolling object reads as rolling rather than sliding — and
    // it turns by exactly s/R, which is the only rotation in the app that
    // corresponds to anything.
    const turned = -(body.spin || 0);
    group.appendChild(svg('line', {
      x1: r(centre.x), y1: r(centre.y),
      x2: r(centre.x + radius * 0.85 * Math.cos(turned)),
      y2: r(centre.y + radius * 0.85 * Math.sin(turned)),
      stroke: 'var(--body-ink)', 'stroke-width': 1.5, 'stroke-opacity': 0.4,
    }));
  } else {
    const w = Math.max(6, toPixels(cam, body.width));
    const h = Math.max(4, toPixels(cam, body.height));
    const spin = -((body.angle || 0) * 180) / Math.PI;
    group.appendChild(svg('rect', {
      x: r(centre.x - w / 2), y: r(centre.y - h / 2), width: r(w), height: r(h), rx: 3,
      fill, stroke, 'stroke-width': strokeWidth,
      transform: spin ? `rotate(${r(spin)} ${r(centre.x)} ${r(centre.y)})` : null,
    }));
  }

  if (body.label && !body.projectile) {
    // Centred under the body, where there is room to grow — and handed to the
    // collective placer rather than positioned here, so an arrow's label cannot
    // land on top of it. A shot gets none: twenty of them would be the clutter
    // all of this is trying to avoid.
    const width = body.label.length * 6.5;
    const below = toPixels(cam, Math.max(body.radius, (body.height || 0) / 2)) + 16;
    labels.push({
      x: centre.x - width / 2, y: centre.y + below, width, height: LABEL_H.body,
      text: body.label, colour: 'var(--text-dim)', weight: 600, size: 11,
    });
  }
  return group;
}

/* -------------------------------------------------------------- vectors -- */

/**
 * Every arrow the picker has asked for, scaled together.
 *
 * The scales are computed across *all* the forces, including the ones currently
 * switched off, so that hiding an arrow does not silently rescale the ones
 * still showing. Turning the weight arrow off must not make the friction arrow
 * longer, or the comparison the picker exists to enable is broken by using it.
 */
function drawVectors(world, cam, { vectors, view, ordinary, labels, labelIds = null }) {
  const group = svg('g', { class: 'scene__vectors' });

  /*
   * Cannon shots carry no arrows, for the same reason they carry no label and
   * no trail: they are what is being fired at the experiment, not the
   * experiment. Twenty of them with six arrows each is a hundred and twenty
   * arrows over a drawing that is trying to show four.
   *
   * It also keeps one invariant clean. A shot is allowed to leave the canvas —
   * that is the point of not framing on it — and an arrow attached to one would
   * leave with it, so "nothing is drawn outside the drawing" would stop being
   * checkable for everything else.
   */
  const perBody = ordinary
    .filter((b) => !b.fixed && !b.projectile && Number.isFinite(b.pos.x) && Number.isFinite(b.pos.y))
    .map((body) => ({ body, result: forcesFor(world, body) }));

  const scales = {
    force: makeScale(perBody.flatMap(({ result }) => [...result.forces.map((f) => f.magnitude), result.net.magnitude]), ARROW_PX.force),
    velocity: makeScale(perBody.map(({ body }) => len(body.vel)), ARROW_PX.velocity),
    acceleration: makeScale(perBody.map(({ result }) => len(result.acceleration)), ARROW_PX.acceleration),
    momentum: makeScale(perBody.map(({ body }) => len(body.vel) * body.mass), ARROW_PX.momentum),
  };
  const showValues = view.showValues !== false;

  for (const { body, result } of perBody) {
    const origin = toScreen(cam, body.pos);
    const labelled = showValues && (!labelIds || labelIds.has(body.id));

    /*
     * Contact forces are drawn from the contact, not from the centre of mass.
     *
     * Friction and the normal force do not act at the middle of an object; they
     * act where it touches something, and drawing them from the centre quietly
     * says otherwise. It is the same picture a textbook draws — the normal
     * force rising out of the surface and friction lying along it, both rooted
     * at the point of contact — and it is also the only way the two stop
     * overlapping the weight arrow that genuinely does act at the centre.
     *
     * Where the object slides, friction is drawn from the trailing edge of the
     * contact rather than its middle, which is where a reader looks for it.
     */
    const contactAt = result.contact.touching && result.contact.normal
      ? contactPoint(cam, body, result.contact.normal, body.vel)
      : null;
    const rootFor = (id) => (contactAt && CONTACT_FORCES.has(id) ? contactAt : origin);

    const wanted = result.forces.filter((f) => vectors[f.id] && scales.force.visible(f.magnitude));
    wanted.forEach((f, i) => {
      const rooted = rootFor(f.id);
      group.appendChild(arrow(rooted, f.vec, scales.force.lengthFor(f.magnitude), `var(${f.token})`, {
        label: labelled ? `${f.symbol} ${fmtFixed(f.magnitude, f.magnitude < 10 ? 2 : 1)} N` : null,
        // Fanned slightly so two forces along one line stay separable — weight
        // and the normal force are exactly opposite and exactly equal on a
        // resting body, and drawn on one line they look like one arrow. Not
        // needed for the ones rooted at the contact: they are already apart.
        offset: rooted === origin ? fanOffset(i, wanted.length) : 0,
        labels,
      }));
    });

    if (vectors.net && scales.force.visible(result.net.magnitude)) {
      group.appendChild(arrow(origin, result.net.vec, scales.force.lengthFor(result.net.magnitude), `var(${FORCE_STYLE.net.token})`, {
        label: labelled ? `F_net ${fmtFixed(result.net.magnitude, 2)} N` : null,
        dashed: true,
        width: 3.5,
        labels,
      }));
    }

    if (vectors.velocity) {
      group.appendChild(arrow(origin, body.vel, scales.velocity.lengthFor(len(body.vel)), 'var(--vec-velocity)', {
        label: labelled ? `v ${fmtFixed(len(body.vel), 2)} m/s` : null,
        width: 3,
        labels,
      }));
    }
    if (vectors.acceleration) {
      group.appendChild(arrow(origin, result.acceleration, scales.acceleration.lengthFor(len(result.acceleration)), 'var(--vec-acceleration)', {
        label: labelled ? `a ${fmtFixed(len(result.acceleration), 2)} m/s²` : null,
        width: 2.5,
        offset: 11,
        labels,
      }));
    }
    if (vectors.momentum) {
      const p = vscale(body.vel, body.mass);
      group.appendChild(arrow(origin, p, scales.momentum.lengthFor(len(p)), 'var(--vec-momentum)', {
        label: labelled ? `p ${fmtFixed(len(p), 2)} kg·m/s` : null,
        width: 2.5,
        offset: -11,
        labels,
      }));
    }
  }
  return group;
}

/** Small non-zero arrows stay visible; zero ones are not drawn at all. */
function makeScale(magnitudes, maxPixels) {
  const largest = magnitudes.reduce((m, v) => Math.max(m, Math.abs(Number(v) || 0)), 0);
  if (largest <= 1e-12) return { lengthFor: () => 0, visible: () => false, largest: 0 };
  return {
    largest,
    lengthFor: (m) => (Math.abs(m) <= 1e-12 ? 0 : Math.min(maxPixels, Math.max(16, (Math.abs(m) / largest) * maxPixels))),
    visible: (m) => Math.abs(m) > 1e-12,
  };
}

const fanOffset = (index, total) => (total <= 1 ? 0 : (index - (total - 1) / 2) * 7);

/** The forces that act where the object touches something, not at its centre. */
const CONTACT_FORCES = new Set(['normal', 'friction', 'rolling']);

/**
 * Where the object meets the surface, in screen pixels.
 *
 * Straight down the normal by the body's support height, then along the surface
 * to the trailing edge of the contact — the back corner of a sliding box, which
 * is where friction is drawn in every textbook and where a reader looks for it.
 * A round body has no trailing edge worth speaking of, so it stays at the point
 * of contact directly beneath the centre.
 */
function contactPoint(cam, body, normal, velocity) {
  const support = body.support ?? body.radius ?? 0;
  const along = alongSurface(normal);
  const speed = velocity ? velocity.x * along.x + velocity.y * along.y : 0;

  // Only a body with a flat face has a back corner to speak of.
  const halfFace = body.kind === 'ball' || !body.width ? 0 : body.width / 2;
  const back = Math.abs(speed) > 1e-3 ? -Math.sign(speed) * halfFace * 0.85 : 0;

  return toScreen(cam, {
    x: body.pos.x - normal.x * support + along.x * back,
    y: body.pos.y - normal.y * support + along.y * back,
  });
}

/**
 * One arrow: shaft, head, and a label request at the tip.
 *
 * The head is barb–apex–barb with the apex exactly on the tip, built by
 * `arrowHead` rather than by hand — drawing it freehand is how arrows end up
 * pointing into the object they are meant to be leaving (pitfalls.md #6).
 *
 * The label is *requested* rather than drawn, because whether it fits depends
 * on the other eight arrows and this function can only see one.
 */
function arrow(origin, vector, lengthPx, colour, {
  label = null, width = 3, dashed = false, offset = 0, labels = null,
} = {}) {
  const group = svg('g', {});
  if (!(lengthPx > 0)) return group;

  // World y is up, screen y is down: the single flip, applied here.
  const dir = norm({ x: vector.x, y: -vector.y });
  if (!dir.x && !dir.y) return group;

  const side = perp(dir);
  const start = { x: origin.x + side.x * offset, y: origin.y + side.y * offset };
  const tip = { x: start.x + dir.x * lengthPx, y: start.y + dir.y * lengthPx };

  group.appendChild(svg('line', {
    x1: r(start.x), y1: r(start.y), x2: r(tip.x), y2: r(tip.y),
    stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round',
    'stroke-dasharray': dashed ? '7 4' : null,
  }));
  group.appendChild(svg('path', {
    d: arrowHead(tip.x, tip.y, dir.x, dir.y, Math.max(8, width * 3.2)),
    fill: colour, stroke: colour, 'stroke-width': 1, 'stroke-linejoin': 'round',
  }));

  if (label && labels) {
    const textWidth = label.length * 6.2;
    labels.push({
      x: tip.x + dir.x * 10 - textWidth / 2,
      y: tip.y + dir.y * 14 + 4,
      width: textWidth,
      height: LABEL_H.arrow,
      text: label,
      colour,
      weight: 600,
      size: 10.5,
    });
  }
  return group;
}

/** Every label, moved apart and then drawn. */
function drawLabels(labels) {
  const group = svg('g', { class: 'scene__labels' });
  const placed = placeLabels(labels, VIEW_W, VIEW_H);
  placed.forEach((spot, i) => {
    const source = labels[i];
    group.appendChild(svg('text', {
      x: r(spot.x + spot.width / 2), y: r(spot.y), 'text-anchor': 'middle',
      fill: source.colour, 'font-size': source.size, 'font-weight': source.weight,
      // A light halo of the panel colour, so a label crossing an arrow it did
      // not overlap in geometry is still readable where the two graze.
      stroke: 'var(--panel)', 'stroke-width': 2.6, 'paint-order': 'stroke',
    }, source.text));
  });
  return group;
}

const r = (v) => Math.round(v * 100) / 100;
const clampY = (v) => Math.min(VIEW_H, Math.max(0, v));

/** What each colour on the drawing means, built from the same tokens. */
export function sceneLegend(world, vectors) {
  const items = [];
  const seen = new Set();
  for (const body of world.bodies) {
    if (body.fixed || body.kind === 'planet') continue;
    for (const f of forcesFor(world, body).forces) {
      if (vectors[f.id] && f.magnitude > 1e-12 && !seen.has(f.id)) {
        seen.add(f.id);
        items.push({ token: f.token, label: f.label });
      }
    }
  }
  if (vectors.net && seen.size > 1) items.push({ token: FORCE_STYLE.net.token, label: 'Net force (the sum of them all)' });
  for (const id of ['velocity', 'acceleration', 'momentum']) {
    if (vectors[id]) items.push({ token: VECTOR_STYLE[id].token, label: VECTOR_STYLE[id].label });
  }

  if (!items.length) return el('div', { class: 'legend muted', text: 'Every arrow is hidden.' });
  return el('div', { class: 'legend' }, items.map((item) => el('div', { class: 'legend__item' }, [
    el('span', { class: 'legend__key', style: { background: `var(${item.token})` } }),
    el('span', { text: item.label }),
  ])));
}

export { VIEW_W, scalePath };
/** The canvas height the last render used, for the pointer maths. */
export const viewHeight = () => VIEW_H;

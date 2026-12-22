/**
 * Prepared experiments, shipped with the app. Pure.
 *
 * Each one is a *sparse patch*, not a saved file: only what differs from the
 * defaults. Two reasons, and both matter more than the brevity. A dozen lines
 * can be read and argued with, where a 1.5 kB blob of state cannot. And a patch
 * inherits later changes to the defaults instead of freezing today's — an
 * example that pins every field is a copy of the app as it was on the day it
 * was written, and it rots from then on.
 *
 * Everything goes out through `migrate`, the same door share links and saved
 * projects use. That is what makes these survive the app changing underneath
 * them: in the last week the surface step was deleted, the push force stopped
 * being allowed to go negative, and `sandbox` split into two features. A
 * hand-written scene that skipped the migration would have quietly broken on
 * each of those, and nobody would have found out until a visitor clicked it.
 */

import { migrate, VECTOR_IDS } from './state.js';

/**
 * The arrows a demonstration turns on, and — just as important — the ones it
 * turns off.
 *
 * Named rather than patched, because the default set is the one that suits the
 * *bench*, not any particular experiment. A demonstration about buoyancy that
 * inherits a sensible default with buoyancy switched off shows a ball sitting
 * in water and reads as broken; one about friction with nine arrows on it shows
 * a thicket. Listing exactly what to draw is the only version of this that
 * cannot drift.
 */
const arrowsFor = (wanted) => Object.fromEntries(
  VECTOR_IDS.map((id) => [id, wanted.includes(id)]),
);

export const EXAMPLES = [
  {
    id: 'crate-on-a-slope',
    title: 'A crate on a slope',
    blurb: 'Friction takes exactly the value needed to hold it — until it cannot.',
    watch: 'It is not sliding, and nothing is holding it but friction. Tilt the '
      + 'ground under "The surface" and watch the friction arrow grow to '
      + 'match: it is never more than it has to be. Past about 27° it runs out '
      + 'of grip and lets go — and then drops from μs 0.5 to μk 0.3, which is '
      + 'why it does not creep away but lurches.',
    stage: 'friction',
    /*
     * 24° against a slip angle of 26.6°, so it is held at about nine tenths of
     * everything friction has. Sitting flat would make the point badly: the
     * friction arrow would be nothing at all, and "it takes the value needed"
     * needs the value to be visibly non-zero and visibly short of its limit.
     */
    params: {
      shapeId: 'cube',
      size: 0.3,
      mass: 12,
      materialId: 'pine',
      slopeDeg: 24,
      // Pine on a wooden floor: wood on wood, a real measured pair.
      surfaceMaterial: 'wood',
      muS: 0.5,
      muK: 0.3,
      // Nothing is pushing it. The whole question is what holds it up.
      pushForce: 0,
      pushSeconds: 0,
      v0: 0,
      x0: 0,
      dropHeight: 0,
      fluidId: 'air',
      worldMode: 'planet',
      objects: [],
      walls: [],
      cannons: [],
    },
    arrows: ['weight', 'normal', 'friction', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Tilt the slope a little, with the crate still holding. What has friction done?',
        options: [
          'Grown, exactly enough to hold',
          'Shrunk, because there is less weight on the surface',
          'Nothing — the crate is held by the normal force',
          'Stayed the same, and the crate is winning',
        ],
        answer: 0,
        why: 'Static friction is not a fixed force. It supplies whatever is needed to '
          + 'hold, up to its limit of μs·N, and no more. Watch the friction arrow '
          + 'grow as you tilt.',
      },
      {
        ask: 'Make the crate ten times heavier. At what angle does it now slip?',
        options: [
          'A much shallower angle',
          'The same angle as before',
          'A much steeper angle',
          'It never slips',
        ],
        answer: 1,
        why: 'Both the pull along the slope and the friction limit are proportional to '
          + 'weight, so the weight cancels out entirely. tan θ = μs, and mass is '
          + 'nowhere in it — which is why a plank and a protractor is how μs is '
          + 'actually measured.',
      },
    ],
    teach: {
      how: 'Weight pulls straight down, and on a slope that pull splits in two. '
        + 'One part presses into the surface — the normal force pushes back with '
        + 'exactly that much, which is why the crate does not sink into the ramp. '
        + 'The other part runs down the slope, and there is nothing to balance it '
        + 'but friction. So friction takes whatever value cancels it: 47.9 N '
        + 'here, not because anything chose that number but because that is what '
        + 'is left over.',
      tryThis: [
        'Tap the ground and drag the tilt up one degree at a time and '
        + 'watch the friction arrow grow to match. It is never longer than it '
        + 'has to be.',
        'Keep going past 27°. The crate lets go — and the friction arrow does '
        + 'not vanish, it *drops*, because sliding friction is weaker than the '
        + 'static kind that was holding it.',
        'Make the floor ice and try again. Pine on ice grips at about μs 0.22, '
        + 'so it lets go at about 12° — the same crate, the same weight, a '
        + 'different pair of materials.',
        'Change the mass. The angle it slips at does not move — which is the '
        + 'surprising part, and worth sitting with.',
      ],
      watch: [
        'The net force is exactly zero while it is held. Four arrows on screen '
        + 'and they add to nothing.',
        'The normal force is *shorter* than the weight, and shrinks as you tilt. '
        + 'Only part of the weight presses into the ramp.',
        'The moment it breaks away, the friction arrow shortens rather than '
        + 'disappearing.',
      ],
      learn: 'Static friction is not a fixed force, it is a limit. It supplies '
        + 'whatever is needed up to μs·N and then gives way — and because both '
        + 'the pull along the slope and the limit scale with weight, the angle at '
        + 'which things slide depends on the surfaces and not on how heavy the '
        + 'object is.',
    },
  },
  {
    id: 'two-weights-two-shapes',
    title: 'Two weights, two shapes',
    blurb: 'Four objects, two of each weight and two of each shape. The fluid decides which way they go; the shape decides how fast.',
    watch: 'A sphere and a flat plate of the same weight and the same volume '
      + 'answer the question the same way — they are the same density, and '
      + 'density is the whole of floating. What differs is how long they take: '
      + 'the plate pushes ten times as much fluid out of the way to move the '
      + 'same distance. Change the fluid and both pairs re-sort together.',
    stage: 'fluid',
    /*
     * Two variables, one at a time, which is the only way a comparison
     * teaches anything.
     *
     * All four displace the same 0.0335 m³. A plate of 0.695 m has exactly the
     * volume of a 0.4 m sphere — so within a pair the *density* is identical
     * and the only difference is shape, and across pairs the shape is repeated
     * and the only difference is density. Whatever happens, there is one thing
     * it can be blamed on.
     *
     * The masses are each material’s density times that volume, so the objects
     * genuinely are pine and clay rather than merely labelled as such. Pine at
     * 500 kg/m³ floats in water at 997 with half of itself under; clay at 1700
     * sinks. Neither is close enough to the water to be ambiguous, and neither
     * is so far from it that the drag has nothing to work against.
     *
     * The plate is the one to watch and the one selected: face-on it is the
     * draggiest shape on the bench, C_d 1.28 against the sphere’s 0.47, over
     * 3.8 times the frontal area.
     */
    params: {
      shapeId: 'sphere',
      size: 0.4,
      materialId: 'pine',
      mass: 16.75516,
      x0: -2.4,
      dropHeight: 2,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 0,
      fluidId: 'water',
      worldMode: 'planet',
      objects: [
        { id: 'o2', shapeId: 'plate', size: 0.69459, materialId: 'pine', mass: 16.75516, x: -0.8, y: 2, vx: 0, vy: 0 },
        { id: 'o3', shapeId: 'sphere', size: 0.4, materialId: 'clay', mass: 56.96754, x: 0.8, y: 2, vx: 0, vy: 0 },
        { id: 'o4', shapeId: 'plate', size: 0.69459, materialId: 'clay', mass: 56.96754, x: 2.4, y: 2, vx: 0, vy: 0 },
      ],
      walls: [],
      cannons: [],
    },
    select: 'o2',
    arrows: ['weight', 'buoyancy', 'drag', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Set the fluid to vacuum and drop all four. Which reaches the ground first?',
        options: [
          'The heavy sphere, because it weighs the most',
          'The two spheres, because they are the least draggy',
          'All four together',
          'The light plate, because it has the most area',
        ],
        answer: 2,
        why: 'With no fluid there is no drag and no buoyancy, so the only force is '
          + 'weight — and weight is proportional to mass, so the acceleration is the '
          + 'same for everything. Mass cancels. It is the same reason a hammer and a '
          + 'feather land together on the Moon.',
      },
      {
        ask: 'In water, the pine sphere and the pine plate do what?',
        options: [
          'Both rise, together',
          'Both sink, and the plate gets there sooner',
          'The sphere rises and the plate sinks',
          'Both rise, and the sphere gets there sooner',
        ],
        answer: 3,
        why: 'Same mass and same volume means the same density, so they answer the '
          + 'same way — up. The plate is slower because face-on it has 3.8 times the '
          + 'frontal area and nearly three times the drag coefficient. Shape sets how '
          + 'long, not what.',
      },
      {
        ask: 'What would make the clay pair float?',
        options: [
          'A fluid denser than 1700 kg/m³',
          'Turning them into spheres',
          'Nothing — clay always sinks',
          'A bigger shape at the same mass',
        ],
        answer: 0,
        why: 'Floating is a comparison of two densities. Clay is 1700 kg/m³, so any '
          + 'fluid denser than that lifts it — or spreading the same mass through '
          + 'more volume would drop its density below the fluid, which is exactly how '
          + 'a steel ship floats.',
      },
    ],
    teach: {
      how: 'Four objects, and every one of them displaces the same 0.0335 m³. '
        + 'So the buoyant force — the weight of that much fluid — is identical '
        + 'on all four. The two on the left weigh 16.8 kg, the two on the right '
        + '57.0 kg, and each weight comes as a sphere and as a flat plate. Rise '
        + 'or sink is the weight against the buoyancy and nothing else, so the '
        + 'pairs answer together. The shape cannot change the answer; it can '
        + 'only change how long the answer takes.',
      tryThis: [
        'Press Play. The two pine objects rise, the two clay ones sink — by '
        + 'pair, not by shape.',
        'Watch the plates. Same answer as their spheres, far more slowly: '
        + 'face-on a plate has 3.8 times the frontal area and nearly three '
        + 'times the drag coefficient.',
        'Switch the fluid to honey. Everything slows by a factor of ten '
        + 'thousand in viscosity, and the clay still sinks — honey at 1420 '
        + 'kg/m³ is still lighter than clay.',
        'Switch to air. Now all four fall, because air is eight hundred times '
        + 'thinner than water and nothing here is that light. The spheres get '
        + 'well ahead of the plates.',
        'Set the two clay objects to pine in "The object" and "Other objects" '
        + 'and run it again — four identical densities, two shapes, and the '
        + 'only thing left to see is drag.',
      ],
      watch: [
        'All four buoyancy arrows are the same length, always. Same volume, '
        + 'same fluid, same push — every difference is in the weight arrows.',
        'Within a pair the drag arrows are wildly different and the answer is '
        + 'the same. Across pairs the drag arrows match and the answer flips.',
        'The plates wobble less than you might expect: this bench holds a '
        + 'shape face-on to its motion rather than letting it tumble, which is '
        + 'a simplification and is declared as one.',
      ],
      learn: 'Whether a thing floats is a comparison of two densities, and '
        + 'nothing else — not its weight, not its size, not its shape. What '
        + 'the shape decides is how quickly it gets where it was always going. '
        + 'Confusing the two is why a sheet of steel seems like it should '
        + 'behave differently from a steel ball, and why a ship floats.',
    },
  },
  {
    id: 'rolling-against-sliding',
    title: 'A ball and a box on the same slope',
    blurb: 'Same wood, same mass, same size, same slope. One rolls away; the other does not move.',
    watch: 'Nothing separates these two but their shape, and the result is not '
      + 'that one is a little easier to move than the other — it is that one '
      + 'moves and one does not. Rolling and sliding are different mechanisms, '
      + 'and on this surface they are fifty times apart.',
    stage: 'fluid',
    /*
     * Step six rather than five, because a second object is needed to put them
     * side by side and the extra objects arrive here. The fluid is set to
     * vacuum so drag and buoyancy stay out of it: the whole comparison is about
     * what happens at the contact, and air would put a second difference
     * between two objects that are meant to differ in exactly one way.
     *
     * Eight degrees is chosen to sit between the two thresholds. A ball on wood
     * starts rolling past about 0.6°, a box on wood starts sliding past 26.6°,
     * and eight is comfortably inside that gap — so the same slope gives
     * opposite answers, which is the whole demonstration.
     *
     * They start apart, with the ball downhill, so it rolls away from the box
     * rather than into it.
     */
    params: {
      shapeId: 'sphere',
      size: 0.3,
      mass: 5,
      materialId: 'pine',
      x0: -1,
      dropHeight: 0,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 8,
      // Wood on wood, so both objects meet exactly the same surface.
      surfaceMaterial: 'wood',
      muS: 0.5,
      muK: 0.3,
      fluidId: 'vacuum',
      worldMode: 'planet',
      objects: [
        { id: 'o2', shapeId: 'cube', size: 0.3, materialId: 'pine', mass: 5, x: 2, y: 0, vx: 0, vy: 0 },
      ],
      walls: [],
      cannons: [],
    },
    arrows: ['weight', 'normal', 'friction', 'rolling', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Same wood, same mass, same slope. Why does only the ball move?',
        options: [
          'The ball is lighter where it touches',
          'Rolling is a different mechanism, and costs about a hundredth as much',
          'The box has more surface area touching',
          'The ball has a lower centre of gravity',
        ],
        answer: 1,
        why: 'Sliding tears two surfaces across each other and costs μ·N. Rolling only '
          + 'has to flex the contact, and costs roughly a hundredth of that. A wheel '
          + 'is not a slippier surface; it is a different way of meeting the ground.',
      },
      {
        ask: 'Steepen the slope until the box moves too. What happens to the ball?',
        options: [
          'It stops, overtaken by the box',
          'Nothing changes for it',
          'It runs away faster still',
          'It starts to slide instead of roll',
        ],
        answer: 2,
        why: 'The ball was already rolling and steeper means more of the weight pulls '
          + 'along the slope, so it accelerates harder. The box needed the angle to '
          + 'pass tan θ = μs before anything happened at all.',
      },
    ],
    teach: {
      how: 'The box is held by dry friction, which can supply up to μs times '
        + 'the normal force — on wood that is 0.5, and an eight-degree slope '
        + 'only asks for 0.14 of it. The ball is not held by friction at all. '
        + 'It rolls, and what resists rolling is the contact flexing and '
        + 'springing back imperfectly, worth about 0.01. The slope asks for more '
        + 'than that, so the ball goes.',
      tryThis: [
        'Press Play. The ball rolls away and the box does not move.',
        'Lower the tilt a degree at a time. The ball keeps going down to about '
        + 'half a degree — below that even rolling resistance is enough.',
        'Now raise it past 27°. The box finally lets go, at a slope fifty times '
        + 'steeper than the one that moved the ball.',
        'Change the ball to a cube in the object panel. It stops dead, on the '
        + 'same slope, with the same mass and the same wood.',
      ],
      watch: [
        'The arrows are labelled differently: the box has a friction arrow, the '
        + 'ball has a rolling resistance arrow. They are not the same force '
        + 'under two names.',
        'The ball\'s arrow is so short it is barely there, next to a box arrow '
        + 'long enough to cancel the whole pull down the slope.',
        'The box\'s net force is exactly zero while it sits. The ball\'s is not, '
        + 'which is why it accelerates the whole way down.',
      ],
      learn: 'A wheel is not a slippier surface — it is a different mechanism. '
        + 'Sliding friction tears surfaces across each other and costs μN; '
        + 'rolling only has to flex the contact and costs a hundredth of that. '
        + 'That gap, not lubrication, is why wheels were worth inventing.',
    },
  },
  {
    id: 'target-shooting',
    title: 'Three targets, one cannon',
    blurb: 'One shot lands. The other two need a different angle or a different speed.',
    watch: 'The cannon never changes what it does — it is the arc that decides '
      + 'which shelf gets hit. One target sits on the path the shot already '
      + 'takes; one is too high for it and one is too far. Neither can be '
      + 'reached by aiming harder in the same direction.',
    stage: 'collide',
    /*
     * The middle shelf is on the trajectory the default settings already
     * produce, so something happens on the first shot rather than the example
     * opening with three misses and no clue why.
     *
     * The other two are deliberately unreachable without changing something,
     * and they fail in opposite directions: the high one is above the apex, so
     * it needs more height; the far one is past where the shot lands, so it
     * needs more range. Aiming higher gets the first and loses the second,
     * which is the thing worth discovering — for a given speed there is a limit
     * to how far a thing can be thrown, and the angle that reaches highest is
     * not the angle that reaches furthest.
     *
     * The trajectory was measured with drag on, not worked out on paper: air
     * takes about half a metre off the range at these speeds, which is enough
     * to move a shelf from a hit to a miss.
     */
    params: {
      shapeId: 'sphere',
      size: 0.3,
      // Balsa, so a hit visibly knocks it off rather than shrugging.
      materialId: 'balsa',
      mass: 2.262,
      x0: 4.15,
      dropHeight: 1.75,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 0,
      fluidId: 'air',
      worldMode: 'planet',
      collisions: true,
      objects: [
        // Too high: it sits above the apex of the default arc.
        { id: 'o2', shapeId: 'sphere', size: 0.3, materialId: 'balsa', mass: 2.262, x: 0.6, y: 3.4, vx: 0, vy: 0 },
        // Too far: the default shot is on the ground before it gets here.
        { id: 'o3', shapeId: 'sphere', size: 0.3, materialId: 'balsa', mass: 2.262, x: 8.6, y: 0.6, vx: 0, vy: 0 },
      ],
      walls: [
        { x1: 3.6, y1: 1.75, x2: 4.8, y2: 1.75, bulge: 0, restitution: 0.2, mu: 0.6 },
        { x1: 0.0, y1: 3.4, x2: 1.2, y2: 3.4, bulge: 0, restitution: 0.2, mu: 0.6 },
        { x1: 8.0, y1: 0.6, x2: 9.2, y2: 0.6, bulge: 0, restitution: 0.2, mu: 0.6 },
      ],
      cannons: [
        {
          id: 'cannon1', x: -6, y: 0.5, angleDeg: 35, speed: 12,
          mass: 0.6, size: 0.18, shapeId: 'sphere',
          /*
           * Clay, at a bounce of 0.02, so a shot arrives and stays arrived.
           *
           * With a steel shot every trajectory turned into pinball: six bounces
           * off the shelves and the floor, the path doubling back on itself,
           * and targets "hit" by a ricochet from behind. That is not target
           * shooting and it is not a readable arc.
           */
          materialId: 'clay',
          muS: 2, muK: 1.5, rolling: 0.25,
          // Slow enough to change something between shots and watch the result.
          everySeconds: 3,
        },
      ],
    },
    arrows: ['velocity', 'weight', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Fire at 42°, then at 48° with the same speed. How do the ranges compare?',
        options: [
          '48° falls short by half',
          '48° goes much further',
          '42° goes much further',
          'They land in almost the same place',
        ],
        answer: 3,
        why: 'Range is symmetric about 45°: angles either side of it by the same '
          + 'amount give the same range. 42° and 48° are both 3° off, so they land '
          + 'together — one arrives flatter and sooner, the other higher and later.',
      },
      {
        ask: 'Double the launch speed. The range becomes roughly',
        options: [
          'four times as far',
          'the same, since gravity also doubles',
          'half as far',
          'twice as far',
        ],
        answer: 0,
        why: 'It goes twice as fast sideways *and* stays up twice as long, and those '
          + 'multiply. Range goes with the square of the speed — which is why a small '
          + 'change at the muzzle makes such a large one at the target.',
      },
      {
        ask: 'At the top of the arc, what is the vertical speed?',
        options: [
          'Its maximum',
          'Zero',
          'The same as the horizontal speed',
          'Half the launch speed',
        ],
        answer: 1,
        why: 'The top of the arc is exactly where the upward motion has been used up '
          + 'and the fall has not started. The *horizontal* speed is unchanged '
          + 'throughout — the two are independent, which is the whole of projectile '
          + 'motion.',
      },
    ],
    teach: {
      how: 'Once a shot has left the barrel nothing is pushing it along. Its '
        + 'sideways speed only changes because of air; its upward speed is '
        + 'taken away by gravity at the same rate whatever the shot is doing, '
        + 'which is what bends the path into an arc. Where that arc goes is '
        + 'settled entirely at the moment of firing, by the angle and the speed '
        + 'and nothing else.',
      tryThis: [
        'Press Play and watch the first shot. At 35° and 12 m/s it hits the '
        + 'middle shelf.',
        'Raise the angle to 42°, leaving the speed alone. That reaches the high '
        + 'shelf — seven degrees, and nothing else changed.',
        'Put it back to 35° and raise the muzzle speed to 15 m/s instead. Now '
        + 'the far shelf is in reach, and the high one is not.',
        'Hunt for the angle that throws furthest at a fixed speed. It is about '
        + '43° here — a little under the 45° of the textbook, because there is '
        + 'air in the way and the cannon is above the ground it lands on.',
      ],
      watch: [
        'The velocity arrow turns as the shot flies: long and upward at first, '
        + 'horizontal at the top, long and downward at the end. Its length is '
        + 'the speed and its direction is the heading.',
        'The weight arrow never changes — not at the top, not on the way down. '
        + 'Gravity is not stronger at the end of the arc, the shot has simply '
        + 'been falling for longer.',
        'At the very top the shot is not motionless. It has stopped going up '
        + 'and is still going sideways at nearly its launch speed.',
        'Angle buys height and speed buys range, and they are not '
        + 'interchangeable — no amount of aiming higher will reach the far '
        + 'shelf, and no amount of speed at 35° will reach the high one.',
      ],
      learn: 'A projectile is doing two independent things at once: moving '
        + 'sideways at a steady rate, and falling. Neither affects the other. '
        + 'Every question about range and height is answered by working out how '
        + 'long it is in the air and multiplying — which is why a faster shot '
        + 'goes further mostly because it stays up longer, not because it is '
        + 'travelling faster along the ground.',
    },
  },
  {
    id: 'rover-on-a-track',
    title: 'Drive the rover round a flooded track',
    blurb: 'Arrow keys or WASD. The water is both the brake and the speed limit.',
    watch: 'Hold a key and the rover does not keep gaining speed — it settles at '
      + 'one. Let go and it stops in about a third of a metre. Both of those are '
      + 'the water, and between them they are what makes it driveable at all.',
    stage: 'collide',
    /*
     * Water is the point of this one, not the track.
     *
     * The keys apply a force, so in an empty world the rover would accelerate
     * for as long as a key was held and never stop once released — true, and
     * unusable as a driving example. Filling the track with water puts a drag
     * force on the other side of the sum, and because drag grows with the
     * square of the speed it settles the rover at the speed where the two
     * cancel. That gives brakes and a top speed out of one mechanism.
     *
     * Deep space is how the view gets to be from above: `topDown` is chosen
     * when there is no ground and no field, so a plan view and a floor are the
     * same switch. There being no gravity also means buoyancy is exactly zero
     * here — ρVg with g at nothing — so the water only ever resists motion,
     * which is the one thing this example wants from it.
     *
     * The chicane on each long side is there because a constant-radius oval
     * only ever asks one question. A corner that reverses makes the momentum
     * you built up on the straight into a problem to solve.
     */
    params: {
      shapeId: 'magbot',
      size: 0.12,
      mass: 0.6,
      // On the right-hand straight, halfway along it.
      x0: 1.95,
      y0: 0,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      worldMode: 'space',
      fluidId: 'water',
      collisions: true,
      // 30 m/s² of engine settles at about 1.39 m/s in water, which is a lap of
      // this track in roughly eight seconds.
      control: { mode: 'keyboard', targetId: 'main', strength: 30 },
      objects: [],
      cannons: [],
      /*
       * Both walls are offsets of one centreline, 0.45 m either side, so the
       * lane is 0.9 m wide the whole way round including through the chicanes.
       * Drawing the two walls independently does not hold the width: it pinches
       * wherever the curvature changes. The centreline is a path — straight,
       * turn, straight — which is what keeps every join tangent-continuous;
       * a kink in it opens a gap in both walls.
       *
       * Each chicane turns one way, twice back, then out again, so it nets to
       * no change in heading and no change in offset, and the loop still closes.
       */
      walls: [
        { x1: 2.4, y1: 0, x2: 2.4, y2: 0.5, bulge: 0, restitution: 0.3, mu: 0.5 },
        { x1: 2.4, y1: 0.5, x2: 1.25, y2: 1.65, bulge: -0.3368, restitution: 0.3, mu: 0.5 },
        { x1: 1.25, y1: 1.65, x2: 0.3638, y2: 1.3664, bulge: -0.0726, restitution: 0.3, mu: 0.5 },
        { x1: 0.3638, y1: 1.3664, x2: -0.3638, y2: 1.3664, bulge: 0.1164, restitution: 0.3, mu: 0.5 },
        { x1: -0.3638, y1: 1.3664, x2: -1.25, y2: 1.65, bulge: -0.0726, restitution: 0.3, mu: 0.5 },
        { x1: -1.25, y1: 1.65, x2: -2.4, y2: 0.5, bulge: -0.3368, restitution: 0.3, mu: 0.5 },
        { x1: -2.4, y1: 0.5, x2: -2.4, y2: -0.5, bulge: 0, restitution: 0.3, mu: 0.5 },
        { x1: -2.4, y1: -0.5, x2: -1.25, y2: -1.65, bulge: -0.3368, restitution: 0.3, mu: 0.5 },
        { x1: -1.25, y1: -1.65, x2: -0.3638, y2: -1.3664, bulge: -0.0726, restitution: 0.3, mu: 0.5 },
        { x1: -0.3638, y1: -1.3664, x2: 0.3638, y2: -1.3664, bulge: 0.1164, restitution: 0.3, mu: 0.5 },
        { x1: 0.3638, y1: -1.3664, x2: 1.25, y2: -1.65, bulge: -0.0726, restitution: 0.3, mu: 0.5 },
        { x1: 1.25, y1: -1.65, x2: 2.4, y2: -0.5, bulge: -0.3368, restitution: 0.3, mu: 0.5 },
        { x1: 2.4, y1: -0.5, x2: 2.4, y2: 0, bulge: 0, restitution: 0.3, mu: 0.5 },
        { x1: 1.5, y1: 0, x2: 1.5, y2: 0.5, bulge: 0, restitution: 0.3, mu: 0.5 },
        { x1: 1.5, y1: 0.5, x2: 1.25, y2: 0.75, bulge: -0.0732, restitution: 0.3, mu: 0.5 },
        { x1: 1.25, y1: 0.75, x2: 0.8862, y2: 0.6336, bulge: -0.0298, restitution: 0.3, mu: 0.5 },
        { x1: 0.8862, y1: 0.6336, x2: -0.8862, y2: 0.6336, bulge: 0.2836, restitution: 0.3, mu: 0.5 },
        { x1: -0.8862, y1: 0.6336, x2: -1.25, y2: 0.75, bulge: -0.0298, restitution: 0.3, mu: 0.5 },
        { x1: -1.25, y1: 0.75, x2: -1.5, y2: 0.5, bulge: -0.0732, restitution: 0.3, mu: 0.5 },
        { x1: -1.5, y1: 0.5, x2: -1.5, y2: -0.5, bulge: 0, restitution: 0.3, mu: 0.5 },
        { x1: -1.5, y1: -0.5, x2: -1.25, y2: -0.75, bulge: -0.0732, restitution: 0.3, mu: 0.5 },
        { x1: -1.25, y1: -0.75, x2: -0.8862, y2: -0.6336, bulge: -0.0298, restitution: 0.3, mu: 0.5 },
        { x1: -0.8862, y1: -0.6336, x2: 0.8862, y2: -0.6336, bulge: 0.2836, restitution: 0.3, mu: 0.5 },
        { x1: 0.8862, y1: -0.6336, x2: 1.25, y2: -0.75, bulge: -0.0298, restitution: 0.3, mu: 0.5 },
        { x1: 1.25, y1: -0.75, x2: 1.5, y2: -0.5, bulge: -0.0732, restitution: 0.3, mu: 0.5 },
        { x1: 1.5, y1: -0.5, x2: 1.5, y2: 0, bulge: 0, restitution: 0.3, mu: 0.5 },
      ],
    },
    arrows: ['velocity', 'control', 'drag', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'The rover reaches a top speed well below what its motor could do. What '
          + 'sets it?',
        options: [
          'The mass of the rover',
          'The motor running out of power',
          'Where drag grows to match the thrust',
          'Friction with the track',
        ],
        answer: 2,
        why: 'Drag rises with speed until it equals the push, and then nothing '
          + 'accelerates any more. Top speed is where those two curves cross, not a '
          + 'property of the engine.',
      },
      {
        ask: 'Try it: to go twice as fast through the water, how much more thrust is needed?',
        options: [
          'the same, once it is moving',
          'eight times as much',
          'twice as much',
          'four times as much',
        ],
        answer: 3,
        why: 'Drag goes with the square of the speed, so doubling the speed needs four '
          + 'times the force to balance it. That is why the last few km/h of anything '
          + 'are so expensive — and why the water makes such a difference here.',
      },
    ],
    teach: {
      how: 'Holding a key applies a steady force and F = ma turns it into an '
        + 'acceleration. The water pushes back with a drag force that grows '
        + 'with the square of the speed, so the faster the rover goes the '
        + 'harder the water resists. It stops speeding up at the point where '
        + 'drag has grown to match the thrust: the net force is then zero and '
        + 'the speed holds steady. Let go and the thrust vanishes while the '
        + 'drag does not, which is what stops it.',
      tryThis: [
        'Drive a lap. Notice the rover reaches a speed and stays there rather '
        + 'than getting faster and faster.',
        'Let go on a straight and watch how far it drifts. It is about a third '
        + 'of a metre, and it is under 0.05 m/s within a second and a bit.',
        'Turn the engine strength up from 30 to 90 — three times the thrust. '
        + 'The top speed does not treble, it goes from about 1.4 to about 2.4 '
        + 'm/s. Nine times the thrust would be needed to treble it.',
        'Take a chicane at full speed, then take it braking first. The rover '
        + 'that arrives slower gets through without touching a wall.',
        'Switch the fluid to air and try the same lap. The brakes are gone.',
      ],
      watch: [
        'The control arrow is a fixed length while a key is held — the engine '
        + 'does not know or care how fast the rover is going.',
        'The drag arrow starts at nothing and grows as the rover speeds up. '
        + 'Watch it until it is exactly as long as the control arrow.',
        'At that moment the net force arrow disappears. That is what a top '
        + 'speed is: not the engine running out, but the resistance catching up.',
        'Let go and the control arrow vanishes while the drag arrow does not — '
        + 'so the net force now points backwards, and that is the brake.',
      ],
      learn: 'Anything moving through a fluid has a top speed, and it is set by '
        + 'where drag catches thrust rather than by the engine. Because drag '
        + 'goes with the square of the speed, the arithmetic is unkind: four '
        + 'times the push buys twice the speed, and nine times buys three. That '
        + 'is the same sum that decides a terminal velocity for a falling '
        + 'skydiver, the top speed of a ship, and why the last few miles per '
        + 'hour of a car cost more engine than all the rest put together.',
    },
  },
  {
    id: 'rocket-to-orbit',
    title: 'A Falcon 9, straight up to the ISS',
    blurb: 'Real mass, real thrust. It reaches the height the ISS flies at, '
      + 'and falls straight back down again.',
    watch: 'It gets to 408 km, which is where the ISS is. It is still not in '
      + 'orbit and never will be, because an orbit is a sideways speed and this '
      + 'rocket has none. Height was the easy part.',
    stage: 'fluid',
    /*
     * Every input is the real figure for a Falcon 9 Block 5: 549,054 kg on the
     * pad and 7.607 MN of sea-level thrust from the nine Merlins. The burn is
     * the one number chosen rather than looked up, and it barely is: 370
     * seconds of that thrust, pointed straight up, tops out at 408 km, and the
     * ISS orbits at about 400. The real rocket does the same job in about the
     * same time by tipping over and spending it on speed instead.
     *
     * Aiming at the height rather than at orbit is what makes the example
     * honest. Reaching orbit needs 7,660 m/s sideways; burning straight up for
     * the full nine minutes gets nowhere near it, and calling that "trying to
     * reach orbit" would have taught that the attempt was close. It was not.
     * Getting to the altitude and falling straight back is the whole lesson.
     *
     * It also puts the weight arrow somewhere useful. Over 16 km it lost half a
     * percent and you had to read the number; over 408 km it loses 11.7% -
     * 5.39 MN on the pad against 4.76 at the top - which is visible on the
     * arrow while you watch.
     *
     * Three things this cannot model, none of which spoil the lesson:
     *
     * - Constant mass. Nine tenths of a real Falcon 9 is propellant, so the
     *   real one lightens as it burns and ends up pulling around 3.5 g. Ours
     *   never lightens, which makes it a sluggish, pessimistic rocket.
     * - Straight up. A real launch pitches over within seconds, because the
     *   point is sideways speed. Going straight up is the mistake on show.
     * - The drawn shape is far stubbier than a real rocket, so its frontal area
     *   comes out near 294 m2 against a true 10.8 and the drag reads about
     *   fifteen times high. Even overstated it peaks at 541 kN, 7% of thrust,
     *   which is the honest headline either way: air is not what makes this
     *   hard.
     */
    params: {
      shapeId: 'spaceship',
      // The real length of a Falcon 9, at the cost of a stubbier frontal area.
      size: 70,
      // Block 5 on the pad, fully fuelled.
      mass: 549054,
      materialId: 'clay',
      x0: 0,
      dropHeight: 0,
      v0: 0,
      // Nine Merlin 1D engines at sea level.
      pushForce: 7607000,
      pushAngleDeg: 90,
      // Long enough to arrive at the height the ISS flies at, and no longer.
      pushSeconds: 370,
      slopeDeg: 0,
      fluidId: 'atmosphere',
      worldMode: 'planet',
      objects: [],
      cannons: [],
      walls: [],
    },
    arrows: ['velocity', 'applied', 'weight', 'drag', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'The rocket reaches 408 km — exactly the ISS altitude — and falls '
          + 'straight back. Why?',
        options: [
          'It has height but almost no sideways speed',
          'The ISS altitude is above the atmosphere',
          'Gravity is stronger up there',
          'It ran out of fuel too early',
        ],
        answer: 0,
        why: 'An orbit is falling sideways fast enough to keep missing the ground — '
          + 'about 7.7 km/s at that height. Going straight up buys height and no '
          + 'sideways speed at all, so it comes straight back. Getting to space is '
          + 'easy; staying is the hard part.',
      },
      {
        ask: 'Watch the Height readout climb. Which layer does it spend the longest in?',
        options: [
          'Mesosphere',
          'Thermosphere',
          'Troposphere',
          'Stratosphere',
        ],
        answer: 1,
        why: 'The thermosphere runs from 85 km to 600 km — wider than everything below '
          + 'it put together. The ISS, the aurora and most satellites are all inside '
          + 'it, which is why so much happens in a layer nobody can breathe in.',
      },
    ],
    teach: {
      how: 'Thrust up, weight down, drag against the motion. A Falcon 9 leaves '
        + 'the pad with 7.61 MN of thrust against 5.39 MN of weight, so only '
        + '2.2 MN is left to accelerate 549 tonnes - about 4 m/s2, less than '
        + 'half a g. It is barely winning at the start, which is why a launch '
        + 'looks so slow for the first few seconds. As it climbs, gravity '
        + 'itself weakens and the same thrust buys more.',
      tryThis: [
        'Press Play and watch the elevation. It crosses 100 km - the Karman '
        + 'line, the usual edge of space - after about 228 seconds.',
        'Keep watching. It reaches 400 km, the height the ISS flies at, around '
        + '503 seconds, tops out at 408 km, and then comes all the way back.',
        'Read the weight at the top: 4.76 MN against 5.39 MN on the pad. An '
        + 'eighth of its weight, gone, on the same rocket.',
        'Now set the angle to 0 and fire it sideways instead. It stays low and '
        + 'goes fast, which is much closer to what a real launch does after the '
        + 'first minute.',
        'Watch it at 2x. The recorder keeps the whole climb at that speed, so '
        + 'you can scrub back to the launch after it has landed.',
      ],
      watch: [
        'At liftoff the thrust arrow is barely longer than the weight arrow. '
        + 'The whole launch runs on the difference between two nearly equal '
        + 'numbers.',
        'The weight arrow visibly shrinks as it climbs, losing an eighth of its '
        + 'length by the top. This is the same g = G*M/r^2 that was invisible '
        + 'on a 16 km flight.',
        'The drag arrow is a spike near 8 km and then simply gone. Above 100 km '
        + 'there is nothing left to push out of the way.',
        'When the motor cuts at 370 s the rocket is 273 km up and still climbing '
        + 'at 1547 m/s. It coasts for another three minutes before it turns '
        + 'round.',
      ],
      learn: 'Getting to space is easy; staying there is the hard part. This '
        + 'rocket reaches the exact height the ISS flies at, on real thrust and '
        + 'a real amount of fuel, and falls straight back - because an orbit is '
        + 'not an altitude. It is going sideways fast enough that the ground '
        + 'curves away as quickly as you fall towards it. The ISS does that at '
        + 'about 7660 m/s. Ours arrives at the same height doing nothing '
        + 'sideways at all, which is why it comes home. That gap, not the '
        + 'height, is what a launch really spends its fuel on, and why real '
        + 'rockets tip over almost as soon as they clear the tower.',
    },
  },
  {
    id: 'two-in-orbit',
    title: 'Two masses going round each other',
    blurb: 'Nothing is holding it up and nothing is pushing it along. It is '
      + 'falling, and missing.',
    watch: 'The small one never gets any closer and never gets away. Take its '
      + 'sideways speed off and it drops straight in; add too much and it '
      + 'leaves. An orbit is the one speed in between.',
    stage: 'two-masses',
    /*
     * An orbit needs a sideways velocity, and the bench already had one - `v0`
     * has always set the main body moving horizontally. What it needed was the
     * geometry: put the small mass directly above the large one and that
     * horizontal velocity is tangential, which is the whole trick. Sitting them
     * side by side, as the step does by default, makes the same number radial
     * and the two just fall together.
     *
     * The masses are chosen backwards from the answer. A twenty-second orbit at
     * three metres wants G*M = 4*pi^2*r^3/T^2, which is 2.66 - so the pair
     * comes to 3.99e10 kg, split 81:1 because that is the Earth and its Moon.
     * The ratio is what makes it visibly *mutual*: the big one swings around a
     * point rather than sitting still, which is the thing a diagram of the
     * solar system never shows.
     *
     * The pair drifts about a metre over ninety seconds, because only the small
     * mass is given a velocity and the centre of mass keeps whatever momentum
     * that adds. At 81:1 the drift is a thirtieth of the orbit and reads as the
     * pair sailing gently along, which is what a real binary does anyway.
     * Measured over 90 s: separation holds between 3.000 and 3.036 m across
     * four and a half orbits.
     */
    params: {
      shapeId: 'sphere',
      size: 0.3,
      // A twentieth of a percent of the pair, like the Moon against the Earth.
      mass: 4.869e8,
      materialId: 'concrete',
      x0: 0,
      // Directly above the other mass, so v0 is tangential rather than radial.
      y0: 3,
      // sqrt(G*M/r): the one speed that neither falls in nor climbs away.
      v0: 0.9425,
      pushForce: 0,
      pushSeconds: 0,
      otherMass: 3.9439e10,
      otherSize: 0.7,
      otherX: 0,
      objects: [],
      cannons: [],
      walls: [],
    },
    arrows: ['velocity', 'weight', 'acceleration'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'What holds the two masses in orbit around each other?',
        options: [
          'Nothing; they are beyond each other’s pull',
          'Gravity pulling in, balanced by centrifugal force pushing out',
          'Gravity alone — they are falling and missing',
          'Their sideways speed cancelling gravity',
        ],
        answer: 2,
        why: 'There is no outward force. The only force is gravity, pointing inward '
          + 'the whole time, and it is bending a straight line into a circle. Switch '
          + 'the arrows on and look: there is exactly one, and it never points '
          + 'outward.',
      },
      {
        ask: 'Switch the arrows on and look. Why do astronauts on the ISS float?',
        options: [
          'the station spins',
          'they are beyond the atmosphere',
          'there is no gravity at that height',
          'they are falling, and so is everything around them',
        ],
        answer: 3,
        why: 'At 408 km gravity is still about 89% of its value at the ground. They '
          + 'float because they and the station are falling together — weightlessness '
          + 'is free fall, not the absence of gravity.',
      },
    ],
    teach: {
      how: 'The two masses pull on each other with G*m1*m2/r^2, and nothing '
        + 'else acts at all - there is no floor, no air and no push. Left '
        + 'alone they would simply fall together. What stops that is the '
        + 'sideways speed: by the time the small one has fallen a little way '
        + 'towards the big one, it has also moved sideways far enough that the '
        + 'big one is in a new direction. It keeps falling and keeps missing, '
        + 'and the path closes into a circle.',
      tryThis: [
        'Press Play. It goes round in about twenty seconds and keeps going.',
        'Set the starting speed to 0 and watch instead. With nothing sideways '
        + 'it falls straight in - which is what an orbit is protection from.',
        'Try 0.6 m/s. Too slow to keep missing, so the path becomes an ellipse '
        + 'that dives close and swings out again.',
        'Try 1.4 m/s. Too fast: it climbs away and does not come back.',
        'Watch the big mass rather than the small one. It is moving too, in a '
        + 'little circle of its own - they both go round a point between them.',
      ],
      watch: [
        'The velocity arrow is always across the gap, never along it. It is '
        + 'never pointing at the mass it is going round.',
        'The acceleration arrow always points straight at the other mass, and '
        + 'it never lines up with the velocity. That is the whole difference '
        + 'between falling and falling towards.',
        'Speed and separation stay put on a circular orbit. Slow it down to '
        + '0.6 m/s and both start breathing in and out together - fastest '
        + 'where it is closest.',
        'The trail closes on itself. It is not being steered; it comes back to '
        + 'where it started because the same law applied the whole way round.',
      ],
      learn: 'An orbit is not a balance between gravity and some outward force '
        + '- there is no outward force. It is free fall that keeps missing. '
        + 'The astronauts on the ISS are not beyond gravity; at that height it '
        + 'is still 89% of what it is here. They are falling exactly as this '
        + 'ball is, and travelling sideways fast enough that the Earth curves '
        + 'away underneath them as fast as they drop. Stop them dead and they '
        + 'would fall, like anything else.',
    },
  },
  {
    id: 'marble-run',
    title: 'A fifty-metre marble run',
    blurb: 'Chutes, jumps, a splitter and a dozen plates to bounce off. Three '
      + 'identical marbles, and they do not arrive together.',
    watch: 'Nothing on the track pushes. Every jump, every bounce and all of '
      + 'the speed came out of fifty metres of height, and when it is spent the '
      + 'marbles stop.',
    stage: 'collide',
    /*
     * Thirty-six pieces across fifty metres: steep chutes anchored to the side
     * walls, gaps to fly, curved catches, a splitter, and plates hung in open
     * air with nothing attached to them.
     *
     * The plates are what make it unpredictable. A marble arriving a hand's
     * width further left clips a different one and leaves on a different
     * heading, so three balls released a second apart do not follow each other:
     * they finish spread across thirteen metres of floor, having peaked at
     * 14.9, 16.2 and 20.6 m/s by three different routes.
     *
     * Four things had to be right, and each was found by running it:
     *
     * - Every ramp is anchored to a side wall at its high end. One that stops
     *   short leaves a V, and a marble landing in it sits there for ever -
     *   pinched between a vertical face and a shallow floor with nothing to
     *   roll down. Two of three marbles were lost that way.
     * - Exit headings have to stay downhill. Four features turned so far that
     *   the heading wrapped past 180 degrees and the last section climbed;
     *   every marble ran up and stopped.
     * - Bowls have to be shallow enough to pass a marble on. Deep ones caught
     *   them and rattled them instead.
     * - Nothing may end hard against a wall at a shallow angle. The final curl
     *   did, and wedged a marble at four metres up.
     */
    params: {
      shapeId: 'sphere',
      size: 0.34,
      // Glass at its own density: 2500 kg/m3 through 0.0206 m3.
      mass: 51.4,
      materialId: 'glass',
      x0: -12.2,
      dropHeight: 50.6,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 0,
      fluidId: 'air',
      worldMode: 'planet',
      collisions: true,
      objects: [
        // Stacked above the first, so they set off a moment apart - which is
        // all it takes for them to end up somewhere else.
        { id: 'o2', shapeId: 'sphere', size: 0.34, materialId: 'glass', mass: 51.4, x: -12.5, y: 51.8, vx: 0, vy: 0 },
        { id: 'o3', shapeId: 'sphere', size: 0.34, materialId: 'glass', mass: 51.4, x: -12.8, y: 53, vx: 0, vy: 0 },
      ],
      cannons: [],
      walls: [
        { x1: -13, y1: 49.5, x2: -10.391, y2: 46.7983, bulge: -0.4682, restitution: 0.4, mu: 0.05 },
        { x1: -10.391, y1: 46.7983, x2: -6.1113, y2: 45.4077, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 42.5, x2: 9.9634, y2: 40.041, bulge: 0.3975, restitution: 0.4, mu: 0.05 },
        { x1: 9.9634, y1: 40.041, x2: 6.599, y2: 39.0763, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 5.5, y1: 38, x2: -4.5, y2: 35.5, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -13, y1: 33, x2: -11.0863, y2: 31.3364, bulge: -0.2811, restitution: 0.4, mu: 0.05 },
        { x1: -11.0863, y1: 31.3364, x2: -7.7219, y2: 30.3717, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 27.5, x2: 9.8517, y2: 25.1276, bulge: 0.3653, restitution: 0.4, mu: 0.05 },
        { x1: 9.8517, y1: 25.1276, x2: 6.4873, y2: 24.1629, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -5, y1: 20.5, x2: 0, y2: 22.5, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 0, y1: 22.5, x2: 5, y2: 20.5, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -13, y1: 18, x2: -9.9634, y2: 15.541, bulge: -0.3975, restitution: 0.4, mu: 0.05 },
        { x1: -9.9634, y1: 15.541, x2: -6.599, y2: 14.5763, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 16.5, x2: 10.1303, y2: 14.0921, bulge: 0.3641, restitution: 0.4, mu: 0.05 },
        { x1: 10.1303, y1: 14.0921, x2: 6.8016, y2: 13.0105, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -9.5, y1: 11, x2: -6.5791, y2: 9.8788, bulge: -0.1231, restitution: 0.4, mu: 0.05 },
        { x1: -6.5791, y1: 9.8788, x2: -1.6884, y2: 8.8392, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 6.5, y1: 5.5, x2: 8.5095, y2: 4.2926, bulge: -0.2385, restitution: 0.4, mu: 0.05 },
        { x1: 8.5095, y1: 4.2926, x2: 10.9852, y2: 3.9446, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -2, y1: 30.5, x2: 0.9282, y2: 27.8635, bulge: -0.6784, restitution: 0.4, mu: 0.05 },
        { x1: -12.6, y1: 8, x2: -9.7852, y2: 6.6874, bulge: -0.2044, restitution: 0.4, mu: 0.05 },
        { x1: -9.7852, y1: 6.6874, x2: -7.8574, y2: 5.9086, bulge: 0.1093, restitution: 0.4, mu: 0.05 },
        { x1: -8.5, y1: 45.5, x2: -2.5, y2: 44, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 8, y1: 32.5, x2: 2.5, y2: 31, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -7, y1: 25.5, x2: -2, y2: 26.8, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 3, y1: 13.5, x2: 8.5, y2: 12.2, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -4.5, y1: 6.5, x2: 0.5, y2: 5.2, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -2, y1: 2.2, x2: 2, y2: 3.2, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -13, y1: 51, x2: -13, y2: 34, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -13, y1: 34, x2: -13, y2: 17, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -13, y1: 17, x2: -13, y2: 0, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 51, x2: 13, y2: 34, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 34, x2: 13, y2: 17, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 13, y1: 17, x2: 13, y2: 0, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: -12.6, y1: 0, x2: -12.6, y2: 1.3, bulge: 0, restitution: 0.4, mu: 0.05 },
        { x1: 12.6, y1: 0, x2: 12.6, y2: 1.3, bulge: 0, restitution: 0.4, mu: 0.05 },
      ],
    },
    arrows: ['velocity', 'weight', 'normal', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'A marble is moving fastest at the bottom. Where did that speed come from?',
        options: [
          'Height it gave up on the way down',
          'The curved sections adding energy',
          'Its own weight',
          'The slope pushing it along',
        ],
        answer: 0,
        why: 'A run is a machine for spending height, and it can only spend it once. '
          + 'Every bit of speed anywhere on the track was bought with a metre of '
          + 'descent earlier — which is why every feature has to keep some height in '
          + 'hand for the next one.',
      },
      {
        ask: 'Change the fluid to water. What happens to the marbles?',
        options: [
          'Nothing — the track does the work',
          'They slow down, and some stop short',
          'They go faster, being lubricated',
          'They float off the track',
        ],
        answer: 1,
        why: 'Drag takes energy out of the account on every metre, and that energy '
          + 'came from height that cannot be spent twice. Enough of it and a marble '
          + 'runs out of height before it runs out of track.',
      },
    ],
    teach: {
      how: 'A marble at the top has energy because of where it is, and that is '
        + 'the only supply the run has. Every metre it drops buys the same '
        + 'amount of speed whatever route it takes to get there - which is why '
        + 'a long shallow chute and a short steep one arrive at the same height '
        + 'doing the same speed. What the run does with that is take some back '
        + 'at every bounce, as heat and sound, and once it has all gone the '
        + 'marble stops wherever it happens to be.',
      tryThis: [
        'Press Play and follow one marble. It peaks somewhere near 17 m/s and '
        + 'takes a bit over a minute to come to rest.',
        'Watch all three. They start a second apart from almost the same place '
        + 'and finish metres apart, because a plate hit slightly differently '
        + 'sends a marble somewhere else entirely.',
        'Change the fluid to water. The marbles slow to a crawl and the whole '
        + 'run becomes gentle - drag rises with the square of the speed, so it '
        + 'bites hardest exactly where the run is fastest.',
        'Make the walls bouncier in the obstacles panel and run it again. More '
        + 'of the speed survives each hit and the marbles go further off track.',
        'Set the drop height lower and see how far down the run a marble gets. '
        + 'It can only ever spend the height it started with.',
      ],
      watch: [
        'On a chute the velocity arrow grows steadily and never points along '
        + 'the slope - gravity pulls straight down and the ramp only permits '
        + 'the part along itself.',
        'In the air between features there is no normal force at all. The net '
        + 'force arrow is exactly the weight, and the path is the same parabola '
        + 'a thrown ball makes.',
        'At every bounce the velocity arrow shortens. Nothing gives it back.',
        'The three marbles separate within the first few seconds and never '
        + 'come back together, on a track with nothing random in it at all.',
      ],
      learn: 'A marble run is a machine for spending height, and it can only '
        + 'spend it once. Every bit of speed anywhere on this track was bought '
        + 'with a metre of descent earlier, which is why the features must keep '
        + 'going down and why the run has an end. The three marbles also show '
        + 'something else: the same track, the same balls and a start a second '
        + 'apart is enough to finish metres away from each other. Nothing here '
        + 'is random - it is just that a bounce multiplies small differences, '
        + 'which is why predicting weather is hard and predicting an eclipse is '
        + 'not.',
    },
  },
  {
    id: 'rover-arcade',
    title: 'Drive the rover over the canyon',
    blurb: 'Sixty-five metres of platforms, six gaps and two valleys, with the '
      + 'ground a long way below. Arrow keys or WASD.',
    watch: 'The gaps are jumpable and none of them is jumpable slowly. How far '
      + 'the rover carries is set at the moment it leaves the ramp, and nothing '
      + 'after that can help.',
    stage: 'collide',
    /*
     * A side-on platform level for the real 12 cm rover. Falling is not a
     * special case that had to be built: the ground is already there, and
     * landing on it means the run is over and you drive back to try again.
     *
     * There is no loop-the-loop, and the reason is worth writing down. A real
     * one works because the track crosses over itself - the vehicle is on the
     * outside of the rail going in and on the inside coming round. A wall here
     * is one line with two sides and no crossing, so a closed circle is a fence
     * that stops a rover dead, and a circle with a hole in the bottom is
     * something it drives straight through: tested at seven, nine and eleven
     * metres a second, and it never rose higher than 0.25 m. What does work is
     * a banked valley, which is a loop with the impossible part left out, and
     * there are two of them.
     *
     * Every gap and step is measured rather than guessed. A rover doing six
     * metres a second off a twenty-degree kicker carries about 2.9 m, so the
     * gaps are 2.6, 2.2, 1.7, 1.9, 1.3 and 1.3 - the first is nearly the
     * limit and the last is a formality. Two failures shaped the rest: a
     * section whose last piece pointed downhill dropped the rover into the gap
     * instead of launching it, and a landing shelf placed higher than the
     * ledge before it could not be reached at all.
     */
    params: {
      shapeId: 'magbot',
      size: 0.12,
      mass: 0.6,
      materialId: 'rubber',
      /*
       * The level was tuned against these numbers, before floors and walls had
       * materials: the track's walls keep their own μ 0.9 and the floor keeps
       * these. No real pair gives this grip, and the jumps are sized to it.
       */
      surfaceMaterial: 'custom',
      muS: 0.15,
      muK: 0.09,
      x0: -18,
      dropHeight: 6.08,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 0,
      fluidId: 'air',
      worldMode: 'planet',
      collisions: true,
      // Enough engine to reach a jumping speed on a short platform.
      control: { mode: 'keyboard', targetId: 'main', strength: 14 },
      objects: [],
      cannons: [],
      walls: [
        { x1: -19, y1: 6, x2: -12, y2: 6, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: -12, y1: 6, x2: -11.0323, y2: 6.1188, bulge: -0.0298, restitution: 0.15, mu: 0.9 },
        { x1: -11.0323, y1: 6.1188, x2: -9.0917, y2: 6.6027, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: -6.5, y1: 5.6, x2: -4.5304, y2: 5.2527, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: -4.5304, y1: 5.2527, x2: -2.8884, y2: 4.487, bulge: 0.1193, restitution: 0.15, mu: 0.9 },
        { x1: -2.8884, y1: 4.487, x2: 0.066, y2: 3.9661, bulge: -0.4019, restitution: 0.15, mu: 0.9 },
        { x1: 0.066, y1: 3.9661, x2: 1.8709, y2: 4.124, bulge: 0.1193, restitution: 0.15, mu: 0.9 },
        { x1: 1.8709, y1: 4.124, x2: 3.8405, y2: 3.7767, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 6, y1: 3.4, x2: 8.9836, y2: 3.0864, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 8.9836, y1: 3.0864, x2: 10.2242, y2: 3.2168, bulge: -0.0656, restitution: 0.15, mu: 0.9 },
        { x1: 10.2242, y1: 3.2168, x2: 11.6508, y2: 3.6803, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 13.4, y1: 3.2, x2: 18.4, y2: 3.2, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 18.4, y1: 3.2, x2: 19.2269, y2: 3.3162, bulge: -0.0292, restitution: 0.15, mu: 0.9 },
        { x1: 19.2269, y1: 3.3162, x2: 21.1494, y2: 3.8675, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 23, y1: 3.5, x2: 25.4863, y2: 3.2387, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 25.4863, y1: 3.2387, x2: 26.4236, y2: 3.2878, bulge: -0.0369, restitution: 0.15, mu: 0.9 },
        { x1: 26.4236, y1: 3.2878, x2: 27.8908, y2: 3.5997, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 29.2, y1: 3, x2: 31.189, y2: 2.7909, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 31.189, y1: 2.7909, x2: 32.2115, y2: 2.5736, bulge: 0.0274, restitution: 0.15, mu: 0.9 },
        { x1: 32.2115, y1: 2.5736, x2: 34.0724, y2: 2.378, bulge: -0.0983, restitution: 0.15, mu: 0.9 },
        { x1: 34.0724, y1: 2.378, x2: 35.1177, y2: 2.378, bulge: 0.0274, restitution: 0.15, mu: 0.9 },
        { x1: 35.1177, y1: 2.378, x2: 37.1068, y2: 2.169, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 38.4, y1: 1.6, x2: 42.3781, y2: 2.0181, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 42.3781, y1: 2.0181, x2: 42.7962, y2: 2.04, bulge: 0.0055, restitution: 0.15, mu: 0.9 },
        { x1: 42.7962, y1: 2.04, x2: 45.7962, y2: 2.04, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 45.8, y1: 2, x2: 45.8, y2: 3.6, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: -20, y1: 0, x2: -20, y2: 8, bulge: 0, restitution: 0.15, mu: 0.9 },
        { x1: 46.5, y1: 0, x2: 46.5, y2: 8, bulge: 0, restitution: 0.15, mu: 0.9 },
      ],
    },
    /*
     * Close in and following, the way an arcade game holds its camera.
     *
     * A span of 1.3 m puts the metre grid on 0.1 m, which is the scale the
     * rover is actually built at - a 12 cm machine against 10 cm squares. The
     * level auto-framed is 65 m wide and the rover is then two pixels of it.
     * `follow` is what the Home button selects: keep this zoom, keep the object
     * centred.
     */
    view: { camera: { mode: 'follow', cx: -18, cy: 6.1, span: 1.3 } },
    arrows: ['velocity', 'weight', 'normal', 'control', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'The rover leaves the ramp. What can still change where it lands?',
        options: [
          'Steering in the air',
          'Braking before touchdown',
          'Nothing at all',
          'Accelerating mid-jump',
        ],
        answer: 2,
        why: 'Once the wheels are off, the only force is gravity and the path is a '
          + 'parabola fixed at the lip by speed and angle. A jump is decided before '
          + 'it starts — which is why the run-up is the whole of it.',
      },
      {
        ask: 'Approach the same gap at half the speed. What happens?',
        options: [
          'It clears it and overshoots',
          'It clears it more safely',
          'It falls short, into the gap',
          'It stops at the edge',
        ],
        answer: 3,
        why: 'Try it. It does not dive in — it runs out of drive and stops at the lip, '
          + 'because the wheels are still on the ground the whole way. What it takes '
          + 'to fall in is leaving the edge at all.',
      },
    ],
    teach: {
      how: 'On a platform the rover is held up by the normal force and driven '
        + 'along by its wheels, and it can change what it is doing at any '
        + 'moment. The instant it leaves a ramp both of those stop: there is no '
        + 'surface to push against, so the only force left is weight, and the '
        + 'path is a parabola settled entirely by the speed and angle at the '
        + 'lip. Holding the key down in mid-air does nothing at all, which is '
        + 'the difference between a rover and an aeroplane.',
      tryThis: [
        'Hold the right arrow and go. The first gap needs most of the platform '
        + 'to build up enough speed.',
        'Try creeping up to a gap. The rover stops at the edge rather than '
        + 'dropping in - it simply never gets across, because the jump is '
        + 'bought with speed and there is no other currency.',
        'Too much is a problem too. Around nine on the engine setting the rover '
        + 'clears a shelf entirely and lands in the canyon beyond it.',
        'Keep the key held down while you are in the air, then let go. The '
        + 'flight is identical either way.',
        'Ride the valley without braking. The far side gives back the speed the '
        + 'near side took, minus what the tyres kept - which is why you arrive '
        + 'a little slower than you went in.',
        'Land badly and fall to the canyon floor. Nothing stops you driving '
        + 'back to the start and trying again.',
      ],
      watch: [
        'The normal force arrow disappears the moment the rover leaves a ramp '
        + 'and comes back with a jolt on landing.',
        'In the air the net force arrow is exactly the weight, straight down, '
        + 'however hard you are holding the key.',
        'On the up-slope of a valley the rover slows without braking, and speeds '
        + 'up again on the way down. Height and speed are the same account.',
        'The wheel turns at a rate that matches the ground going past. In the '
        + 'air it keeps whatever spin it left with.',
      ],
      learn: 'A jump is decided before it starts. Once the wheels are off the '
        + 'ramp there is no steering, no braking and no accelerating - only a '
        + 'parabola that was fixed at the lip by how fast and at what angle you '
        + 'left. Every arcade game that lets you steer in mid-air is lying '
        + 'about that, and it is worth knowing which part is the lie: the '
        + 'jumping is real, the second thoughts are not.',
    },
  },
  {
    id: 'space-slalom',
    title: 'Fly the slalom, and try to stop',
    blurb: 'A corridor in deep space with five gates to thread. The engine '
      + 'never switches off and there are no brakes.',
    watch: 'Every correction you make is permanent until you undo it. Push up '
      + 'to clear a gate and you are still going up after it - the same key '
      + 'held the same length of time is what it costs to stop again.',
    stage: 'collide',
    /*
     * The idea was "constant flying force, keys to speed up and slow down",
     * and the honest version of it needed one adjustment: in space there is no
     * slowing down for free. A thruster only ever adds velocity, so braking is
     * the same manoeuvre as accelerating, aimed the other way and paid for at
     * the same price. That is the whole lesson and it is why the gates are the
     * hard part rather than the length of the corridor.
     *
     * The gates reach 8 m into a 14 m corridor from alternating sides, so
     * every one leaves 6 m clear and none of them leaves the middle clear:
     * flying straight down the centre line hits the first gate at x = -21,
     * which is the check that the course is a course. They are 15 m apart, and
     * at about five metres a second that is three seconds - enough to cross the
     * six metres with 1.6 m/s2 of steering, and not much more than enough.
     *
     * There is no fluid and no gravity, so nothing here slows the ship or
     * pulls it off line. Everything that happens to it, the pilot did.
     */
    params: {
      shapeId: 'spaceship',
      size: 1.2,
      mass: 400,
      materialId: 'steel',
      x0: -30,
      y0: 0,
      // Already moving when the corridor starts: this is a fly-through, not a
      // standing start.
      v0: 2,
      // A steady 40 N along the corridor - 0.1 m/s2 on 400 kg, so it builds
      // speed slowly and never stops building it.
      pushForce: 40,
      pushAngleDeg: 0,
      pushSeconds: 600,
      slopeDeg: 0,
      worldMode: 'space',
      fluidId: 'vacuum',
      collisions: true,
      control: { mode: 'keyboard', targetId: 'main', strength: 1.6 },
      objects: [],
      cannons: [],
      walls: [
        { x1: -32, y1: 7, x2: -15, y2: 7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -32, y1: -7, x2: -15, y2: -7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -15, y1: 7, x2: 2, y2: 7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -15, y1: -7, x2: 2, y2: -7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 2, y1: 7, x2: 19, y2: 7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 2, y1: -7, x2: 19, y2: -7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 19, y1: 7, x2: 36, y2: 7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 19, y1: -7, x2: 36, y2: -7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 36, y1: 7, x2: 53, y2: 7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 36, y1: -7, x2: 53, y2: -7, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -20, y1: 7, x2: -20, y2: -1, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -5, y1: -7, x2: -5, y2: 1, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 10, y1: 7, x2: 10, y2: -1, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 25, y1: -7, x2: 25, y2: 1, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 40, y1: 7, x2: 40, y2: -1, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: -13, y1: -7, x2: -5, y2: -7, bulge: -1.8, restitution: 0.35, mu: 0.05 },
        { x1: 16, y1: 7, x2: 24, y2: 7, bulge: -1.8, restitution: 0.35, mu: 0.05 },
        { x1: 50, y1: 7, x2: 50, y2: 2, bulge: 0, restitution: 0.35, mu: 0.05 },
        { x1: 50, y1: -7, x2: 50, y2: -2, bulge: 0, restitution: 0.35, mu: 0.05 },
      ],
    },
    // Following, and far enough out to see the next gate coming.
    view: { camera: { mode: 'follow', cx: -30, cy: 0, span: 34 } },
    arrows: ['velocity', 'applied', 'control', 'net'],
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Fly it, then let go of the keys. What does it take to stop?',
        options: [
          'burn just as hard the other way',
          'turn sideways to lose speed',
          'nothing — it stops on its own',
          'wait for drag to slow you',
        ],
        answer: 0,
        why: 'There is no drag out here and nothing to rub against, so every manoeuvre '
          + 'is bought twice at the same price: once to start it, once to stop it. A '
          + 'pilot who budgets for only the first half arrives somewhere they did not '
          + 'intend.',
      },
      {
        ask: 'Why is a spacecraft harder to fly than a car, even with the same thrust?',
        options: [
          'Space is colder',
          'Nothing removes speed you no longer want',
          'There is less gravity',
          'The engine is weaker in vacuum',
        ],
        answer: 1,
        why: 'A car has friction and air doing half the work of stopping it for free. '
          + 'In vacuum every bit of speed you added is still yours until you spend '
          + 'fuel taking it away again.',
      },
    ],
    teach: {
      how: 'The engine pushes the ship along the corridor and never stops, so '
        + 'it is always gaining speed. The arrow keys add a force of their own '
        + 'in whichever direction is held, and that force changes the velocity '
        + 'for exactly as long as it is held. Nothing here removes velocity: '
        + 'there is no air and no ground, so a sideways drift put in by one '
        + 'press stays until an equal press the other way takes it out.',
      tryThis: [
        'Fly straight down the middle and see what happens. The first gate is '
        + 'in the way - there is no line through this corridor that does not '
        + 'need steering.',
        'Tap up once and let go. The ship keeps climbing at the same rate for '
        + 'ever. This is the mistake that ends most runs.',
        'Learn the rhythm instead: press to start moving across, then press the '
        + 'other way for the same count to stop moving across. Two presses per '
        + 'gate, not one.',
        'Notice how much harder the later gates are. The engine has been '
        + 'running the whole time, so you arrive faster and have less time.',
        'Turn the engine off in the push panel and fly it on the starting speed '
        + 'alone. Easier - and it is the same corridor.',
      ],
      watch: [
        'The control arrow appears only while a key is down. The velocity arrow '
        + 'does not shrink when it goes - that gap is the entire game.',
        'The net force arrow is the two thrusts added together and nothing '
        + 'else. There is no drag term and no weight to balance.',
        'The velocity arrow tilts as you steer and stays tilted. It is not a '
        + 'heading you are setting, it is a velocity you are adding to.',
        'Along the corridor the ship gets steadily faster with no key held at '
        + 'all, because the engine is still running.',
      ],
      learn: 'A spacecraft has no brakes. Every manoeuvre is bought twice: once '
        + 'to start it and once to stop it, at the same price, and a pilot who '
        + 'forgets the second half arrives somewhere they did not intend. This '
        + 'is why real docking takes hours of tiny paired burns, and why the '
        + 'hardest part of getting anywhere in space is not going fast - it is '
        + 'arriving slow.',
    },
  },
  {
    id: 'into-the-water',
    title: 'Dropped into the water',
    blurb: 'Three balls fall through air and hit a lake. Two stop; one keeps going.',
    watch: 'The same three balls fall through the air at very nearly the same '
      + 'rate — air is a thousandth of the density of water, so buoyancy in it '
      + 'is a rounding error and drag has only a metre to work in. Then they '
      + 'reach the surface, and the whole question changes. Nothing about the '
      + 'balls changed at the waterline; what changed is what they are pushing '
      + 'out of the way.',
    stage: 'fluid',
    /*
     * The world itself is water rather than the whole scene being water, which
     * is the point: buoyancy has to *arrive*. In a tank full of water it is
     * already acting when the clock starts and a reader sees a result rather
     * than a transition.
     *
     * Three densities either side of the interesting number. Balsa at 160
     * floats with most of itself proud, pine at 500 floats half under, steel at
     * 7850 never slows. Water is 997, so a ball floats with density/997 of
     * itself submerged: 16% for balsa and 50% for pine, which is close enough
     * to a half to be worth pointing at.
     *
     * Two metres of fall, not ten. Enough for them to be visibly moving when
     * they arrive and short enough that the splash and the settling are both on
     * screen at a zoom where a 0.4 m ball is still a ball.
     */
    params: {
      shapeId: 'sphere',
      size: 0.4,
      materialId: 'balsa',
      mass: 5.36165,
      x0: -1.6,
      dropHeight: 2,
      v0: 0,
      pushForce: 0,
      pushSeconds: 0,
      slopeDeg: 0,
      fluidId: 'air',
      // The floor is not a floor. Everything below the line is water, so a
      // ball falls *into* it rather than onto it.
      surfaceFluidId: 'water',
      worldMode: 'planet',
      objects: [
        { id: 'o2', shapeId: 'sphere', size: 0.4, materialId: 'pine', mass: 16.75516, x: 0, y: 2, vx: 0, vy: 0 },
        { id: 'o3', shapeId: 'sphere', size: 0.4, materialId: 'steel', mass: 263.05602, x: 1.6, y: 2, vx: 0, vy: 0 },
      ],
      walls: [],
      cannons: [],
    },
    select: 'o2',
    /*
     * Weight, buoyancy and the sum, and not drag.
     *
     * Three objects with four labelled arrows each is twelve labels inside
     * three metres, and they sit on top of each other the moment the balls are
     * near the surface together. Drag is the one to drop: it is the subject of
     * its own example, and here it only sets how *fast* the answer arrives
     * rather than what the answer is.
     */
    arrows: ['weight', 'buoyancy', 'net'],
    // Framed to hold the whole strip: the drop, the surface, and the bed.
    view: { camera: { mode: 'manual', cx: 0, cy: -0.75, span: 9 } },
    /*
     * Questions you answer by using the scene, not by remembering.
     *
     * Each one names the setting to change, because the point is to send the
     * reader back to the bench. `why` is what they are really here for: it
     * arrives after the guess, when the answer is a thing they now want.
     */
    quiz: [
      {
        ask: 'Pine is 500 kg/m³ and water is 997. How much of the pine ball sits under '
          + 'the surface?',
        options: [
          'None — it sits on top',
          'All of it',
          'About half',
          'About a sixth',
        ],
        answer: 2,
        why: 'The submerged fraction is the object’s density over the fluid’s: '
          + '500/997, which is almost exactly a half. Balsa at 160 sits about a sixth '
          + 'under, by the same sum. It is also why a ship’s waterline moves as it is '
          + 'loaded.',
      },
      {
        ask: 'The steel ball sinks to the bed and stops. What is holding it up there?',
        options: [
          'Drag from the water',
          'Nothing — it is still sinking slowly',
          'Buoyancy, which finally caught up',
          'The ground pushing back',
        ],
        answer: 3,
        why: 'Buoyancy on steel is nowhere near its weight — that is why it sank. What '
          + 'stops it is the bed: an ordinary normal force, the same one a floor '
          + 'uses. Switch the Normal force arrow on and look.',
      },
      {
        ask: 'Change the world back to solid ground. What happens to all three?',
        options: [
          'They all bounce off the same floor at the surface',
          'They fall straight through',
          'Only the steel one lands',
          'They sort themselves the same way',
        ],
        answer: 0,
        why: 'With no water there is nothing to sort them — air is a thousandth of the '
          + 'density and buoyancy in it is a rounding error. They land together on a '
          + 'floor at the top. The lake is what makes density visible.',
      },
    ],
    teach: {
      how: 'A world does not have to be solid. This one is made of water: '
        + 'everything above the line is air, everything below it is water, and '
        + 'there is nothing to land on. Each ball falls through the air almost '
        + 'unaffected — air is 1.2 kg/m\u00b3 against water at 997 — and then '
        + 'meets a fluid eight hundred times denser, three and a half metres of '
        + 'it with a bed underneath. Buoyancy is the weight of '
        + 'the fluid pushed aside, so at the surface it goes up by the same '
        + 'factor, and how far each ball sinks before that stops it is the '
        + 'whole demonstration.',
      tryThis: [
        'Press Play and watch all three fall together, then separate completely '
        + 'at the waterline.',
        'Watch the balsa ball go under and come back up. It overshoots because '
        + 'it arrives with speed, and the water has to take that away first.',
        'In "The fluid it moves through", change what the world is made of back '
        + 'to solid ground and run it again — now all three bounce off the '
        + 'same floor at the surface and nothing sorts itself.',
        'Try honey instead of water. Even the steel ball slows to a crawl, '
        + 'because honey is ten thousand times more viscous.',
      ],
      watch: [
        'The buoyancy arrow is not there in the air and grows as the ball goes '
        + 'under. It is not switched on at the surface — it has always been the '
        + 'weight of the fluid displaced. In air the ball displaces 0.04 kg, '
        + 'which weighs 0.4 N against its own 53 N; in water it displaces 33 kg.',
        'Balsa settles with about a sixth of itself under the surface, and pine '
        + 'with about half. That fraction is the ball\u2019s density divided by '
        + 'the water\u2019s: 160/997 and 500/997.',
        'The steel ball falls until drag balances its weight, sinks at that '
        + 'steady speed, and lands on the bed. The lake is three and a half '
        + 'metres deep — deep enough to reach a steady speed in, shallow enough '
        + 'to watch the whole thing happen on one screen.',
      ],
      learn: 'Whether something floats is a comparison of two densities, and '
        + 'how much of it sits under the surface is the same comparison as a '
        + 'fraction. A ball half as dense as the liquid floats half submerged. '
        + 'That is the whole of it, and it is why a ship\u2019s waterline moves '
        + 'when it is loaded.',
    },
  },
];

export const exampleById = (id) => EXAMPLES.find((e) => e.id === id) || null;

/**
 * An example as a complete state, ready to be dropped into the app.
 *
 * `migrate` fills in everything the patch does not mention and coerces
 * everything it does, so a mistake in one of these lands as a sane value rather
 * than as a NaN somewhere in the physics.
 */
export function exampleState(id) {
  const example = exampleById(id);
  if (!example) return null;
  return migrate({
    stage: example.stage,
    bench: example.params,
    vectors: arrowsFor(example.arrows || []),
    view: example.view,
    /*
     * Which object the numbers follow. It matters once a scene has more than
     * three things on it, because past that the drawing shows values for the
     * selected one only — so a five-object comparison that leaves this alone
     * puts the readout on whichever object happens to be first rather than on
     * the one the example is about.
     */
    selectedId: example.select,
    // So the app can show this example's own explanation, and keep showing it
    // across a reload or through a share link.
    exampleId: example.id,
  });
}

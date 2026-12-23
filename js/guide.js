/**
 * The how-to content, and the search that finds it.
 *
 * The target is an app nobody has to ask about. A reader who is stuck has one
 * place to look, and what they type there is what *they* would call the thing
 * — "make it fall", "slow motion", "how heavy" — not what the screen calls it.
 * That gap is what the alias map closes.
 *
 * Everything here is data. Adding a how-to or an FAQ is adding an object to an
 * array, not touching layout code, which is what lets the guide grow at the
 * same rate as the app.
 *
 * Pure, so the matching is tested without a browser. The rendering lives in
 * js/ui/guide.js.
 */

/**
 * App word → the everyday words that mean it.
 *
 * Keyed on the term as the app writes it, because the fold-in below looks for
 * the app's own word inside an entry's text. Keep it growing: every time a
 * reader has to be told what something is called, that is an entry.
 *
 * Two rules, both learned by getting them wrong:
 *
 * - **A key must be a word that only means the app thing.** `drag` was keyed
 *   to "air resistance", and "drag the timeline", "drag on the drawing" and
 *   "drag the slider" all carry the word — so searching "air resistance"
 *   returned seven unrelated entries. The force lives under `fluid` now.
 * - **A key must be a word some entry actually contains**, or it can never
 *   fire. `transport` was the app's internal name for the play bar and appears
 *   nowhere a reader can see, so "slow motion" found nothing at all. A test
 *   fails on any key with no home.
 */
export const SEARCH_ALIASES = {
  push: ['force', 'shove', 'throw', 'launch', 'kick', 'newtons', 'how hard', 'thrust'],
  mass: ['weight', 'heavy', 'how heavy', 'kilograms', 'kg', 'size of it'],
  friction: ['grip', 'slide', 'slippery', 'sticky', 'rough', 'skid', 'brakes', 'stopping'],
  fluid: ['air', 'water', 'honey', 'underwater', 'liquid', 'thick',
    'air resistance', 'wind resistance', 'terminal velocity'],
  'what the world is made of': ['lake', 'sea', 'ocean', 'pool', 'ground', 'floor',
    'surface', 'waterline', 'float on', 'sink into', 'splash'],
  buoyancy: ['float', 'sink', 'floats', 'why things float', 'displacement', 'archimedes'],
  gravity: ['falling', 'fall', 'drop', 'weight', 'planet', 'moon', 'orbit', 'space'],
  world: ['planet', 'moon', 'mars', 'earth', 'gravity', 'where it is'],
  // No `step` key: nearly every entry says "go to step 6", so aliasing it to
  // "page" or "lesson" made those words match half the guide.
  level: ['simple', 'advanced', 'expert', 'detail', 'too much', 'too busy', 'more detail'],
  timeline: ['rewind', 'scrub', 'replay', 'go back', 'history', 'earlier'],
  // Not `speed`: the object has one too, and every second entry mentions it.
  'playback speed': ['play', 'pause', 'slow motion', 'faster', 'slower', 'real time'],
  recording: ['how far back', 'memory', 'accuracy', 'sample rate', 'storage'],
  graph: ['chart', 'plot', 'trace', 'over time', 'curve'],
  walls: ['obstacles', 'ramp', 'platform', 'barrier', 'track', 'maze'],
  cannon: ['shoot', 'fire', 'projectile', 'launcher', 'aim'],
  bounce: ['crash', 'hit', 'impact', 'bouncy', 'restitution', 'collision'],
  examples: ['demo', 'preset', 'sample', 'ready made', 'show me', 'prepared'],
  share: ['link', 'send', 'url', 'give to someone'],
  save: ['keep', 'file', 'local save', 'store it', 'come back to it'],
  print: ['pdf', 'paper', 'hand out', 'worksheet'],
  csv: ['export', 'spreadsheet', 'image', 'download the data', 'get the numbers out'],
  reset: ['start over', 'clear', 'undo everything', 'back to the beginning'],
  keyboard: ['drive', 'arrow keys', 'wasd', 'steer', 'play it'],
  zoom: ['camera', 'follow', 'fit', 'too small', 'off screen', 'lost it'],
  theme: ['dark mode', 'light mode', 'night', 'colours'],
};

/**
 * Fold an entry's everyday phrases in, so a search matches the reader's words.
 *
 * The match runs against this expanded string and never against what is shown,
 * so the aliases are invisible in the interface and still findable.
 */
export function searchText(text) {
  const low = String(text || '').toLowerCase();
  let extra = '';
  for (const [term, words] of Object.entries(SEARCH_ALIASES)) {
    if (low.includes(term)) extra += ` ${words.join(' ')}`;
  }
  return `${text} ${extra}`;
}

/**
 * Every word must appear, not any of them.
 *
 * "fluid water" should narrow to the entries about water in a fluid, not widen
 * to everything mentioning either — which is what OR does, and it is why a
 * search box that gets worse the more you type feels broken.
 */
export function guideMatches(text, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;
  const hay = searchText(text).toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((word) => hay.includes(word));
}

/** Everything an entry can be found by, as one string. */
export const howtoText = (h) => `${h.title} ${h.category} ${h.steps.join(' ')}`;
export const faqText = (f) => `${f.q} ${f.a}`;
export const featureText = (f) => `${f.name} ${f.where} ${f.what}`;

/* ------------------------------------------------------------- how-tos -- */

/**
 * One entry per thing a reader actually does.
 *
 * Steps are short, imperative, and name the control, so there is nothing to
 * work out. Where a step names a number the app must honour it — the same rule
 * as a prepared experiment's instructions.
 */
export const HOWTOS = [
  {
    id: 'first-run',
    title: 'Make something happen, from a standing start',
    category: 'Getting going',
    steps: [
      'You are on step 1, "Push it", with an object already on the bench.',
      'Open "The push" in the panel on the right and drag "How hard".',
      'Press Play on the bar under the drawing.',
      'Watch the velocity climb while the push lasts, then hold steady.',
    ],
  },
  {
    id: 'load-example',
    title: 'Load an example',
    category: 'Getting going',
    steps: [
      'Click "Examples" just after the seven steps in the step bar.',
      'Each card shows the scene as it will look, with a line on what it shows.',
      'Press "Load this".',
      'Read the note at the bottom of the page: what to try, what to watch, and the point of it.',
      'Nothing is locked — every control still works once it is loaded.',
    ],
  },
  {
    id: 'change-level',
    title: 'Show more, or show less',
    category: 'Getting going',
    steps: [
      'Use the Simple · Advanced · Expert chips at the right of the step bar.',
      'Simple keeps what the object is doing and the formula that says so.',
      'Advanced adds momentum, the energy figures, and the conditions each equation holds under.',
      'Expert adds the recording settings and, in every panel, what each equation '
        + 'is a special case of and what people commonly get wrong about it.',
      'The physics never changes — the level only sets how much is on screen.',
    ],
  },
  {
    id: 'interactive',
    title: 'Use the bench full screen',
    category: 'Getting going',
    steps: [
      'Choose "Interactive" in the layout chips. On a phone it opens that way.',
      'Tap a thing to change it: an object, the ground, the air, a wall, a cannon.',
      'The words beside the surface line, such as "Air ▾" and "Wood ▾", open what is above and below it.',
      'The buttons on the right pan, zoom in, zoom out and fit everything back on screen. '
        + 'Double-tap the background to fit, or pinch to zoom.',
      'The ✕ at the top right goes back to the page.',
    ],
  },
  {
    id: 'make-it-heavier',
    title: 'Change the mass, or what the object is made of',
    category: 'The object',
    steps: [
      'Open "The object" in the panel on the right.',
      'Pick a shape, then a material — the mass follows from the material and the size.',
      'Or type a mass straight in. "1.5k" and "1500" both mean 1500 kg.',
      'Push it with the same force and watch the acceleration halve as the mass doubles.',
    ],
  },
  {
    id: 'push-harder',
    title: 'Push harder, or for longer',
    category: 'The push',
    steps: [
      'You are on step 1, "Push it".',
      'Open "The push". "How hard" is the force in newtons; "For how long" is the time it lasts.',
      'The slider range follows the object, so the same drag feels the same on a gram and on a tonne.',
      'Press Play. The push stops when its time is up and the object carries on at whatever speed it reached.',
    ],
  },
  {
    id: 'make-it-fall',
    title: 'Make something fall',
    category: 'Gravity',
    steps: [
      'Go to step 3, "Grow it into a planet".',
      'Open "The world it is on" — or tap the planet — and choose a world: Earth, the Moon, Mars.',
      'Set how high it starts with the placement slider, or type it in the Height box.',
      'Press Play and watch the height fall and the speed climb.',
      'Change the world and drop it again: the same object, a different acceleration.',
    ],
  },
  {
    id: 'grow-planet',
    title: 'Grow a mass into a planet',
    category: 'Gravity',
    steps: [
      'Go to step 2, "A second mass". The second mass is a thousand-tonne boulder.',
      'Press the globe button next to the + at the top left, or "Make it a planet" in the second mass\'s panel.',
      'It swings round underneath, then grows for six and a half seconds. Its mass counts up in tonnes, and the gravity at its surface is shown as it grows.',
      'The object above it never moves or changes size. Only the mass under it changes, and the same G·m₁·m₂/r² does all of it.',
    ],
  },
  {
    id: 'friction',
    title: 'Make it slide, or make it grip',
    category: 'Friction',
    steps: [
      'Go to step 4, "Friction". There is a floor.',
      'Tap the ground, or the word under the surface line (such as "Wood ▾"), or open "The surface".',
      'Under "What the world is made of" choose Solid, then a material: asphalt, dry concrete, wood, steel, glass or ice.',
      'Each object grips the floor by its own material, because friction belongs to the pair touching. The panel lists μ for every material on the bench.',
      'Pairs nobody has published a figure for are marked "estimated".',
      'Push the object along and watch how far it travels before it stops. At Advanced, "Gone to heat" counts the energy it loses.',
      'At Advanced, "Custom μ" lets you set your own coefficients, the same for everything.',
    ],
  },
  {
    id: 'tilt',
    title: 'Tilt the ground into a slope',
    category: 'Friction',
    steps: [
      'From step 4, tap the ground or open "The surface".',
      'Drag "Tilt". A positive angle rises to the right, so downhill is to the left.',
      'It snaps to level near the middle, and "Level" makes it flat in one press.',
      'There is no tilt when the world underfoot is a fluid: a liquid has no slope.',
    ],
  },
  {
    id: 'slow-it-down',
    title: 'Slow something down that is moving too fast to see',
    category: 'Watching it',
    steps: [
      'Use the playback speed control on the bar under the drawing — 0.1× is a tenth of real time.',
      'Slowing down also records finer, so scrubbing back through that stretch shows more.',
      'Or change the fluid to water in "The fluid it moves through", which slows the whole scene down physically.',
    ],
  },
  {
    id: 'water-world',
    title: 'Drop something into water instead of onto the ground',
    category: 'Fluids',
    steps: [
      'Go to step 5, "Fluids and objects".',
      'Tap below the surface line, or open "The surface".',
      'Set "What the world is made of" to Fluid, then choose water, honey, glycerol or oil.',
      'The floor moves down: three and a half metres of liquid, with a bed under it.',
      'Set a drop height and press Play. The object falls through the fluid above, '
        + 'hits the liquid, and settles where its own density puts it.',
      'A ball half as dense as the liquid floats half submerged — try balsa, '
        + 'pine and steel and compare. Change the fluid above too, and compare any two.',
    ],
  },
  {
    id: 'fluids',
    title: 'Move it through air, water or honey',
    category: 'Fluids',
    steps: [
      'Go to step 5, "Fluids and objects".',
      'Open "The fluid it moves through" and choose one.',
      'Watch the drag arrow grow with speed, and the object settle at a terminal speed.',
      'A light object in honey barely moves; the same object in vacuum never slows at all.',
    ],
  },
  {
    id: 'vacuum',
    title: 'Take the planet away',
    category: 'Gravity',
    steps: [
      'From step 4, tap the ground or open "The surface".',
      'Set "What the world is made of" to Vacuum. The planet goes: no floor and no gravity.',
      'To bring it back, tap the background and choose Solid or Fluid.',
    ],
  },
  {
    id: 'go-back',
    title: 'Go back and look at what already happened',
    category: 'Watching it',
    steps: [
      'Drag the timeline on the bar under the drawing.',
      'The drawing, the readouts and the graphs all move together — they read the same recording.',
      'Press Play to carry on from where the simulation actually is, not from where you scrubbed to.',
    ],
  },
  {
    id: 'camera',
    title: 'Find the object when it has gone off the edge',
    category: 'Watching it',
    steps: [
      'Press Home above the drawing: it centres on the object and keeps your zoom.',
      'Press "Fit everything" in "The drawing" to frame the whole bench and keep re-framing as it moves.',
      'Zoom in and Zoom out change how close you are; Pan drags the view.',
    ],
  },
  {
    id: 'drive',
    title: 'Drive the object yourself',
    category: 'Playground',
    steps: [
      'Go to step 6, "Playground".',
      'Press the controller button next to the + at the top left, or open "Take the controls".',
      'On a computer choose the arrow keys, click the drawing once to hand them to the object, '
        + 'then hold an arrow key or W A S D.',
      'On a phone choose the joystick for your left or right hand. Drag the knob the way you '
        + 'want to go — the further you push, the harder it thrusts.',
      'Or choose "Follow my finger" and press and hold where you want it to go.',
    ],
  },
  {
    id: 'build-track',
    title: 'Draw walls, ramps and obstacles',
    category: 'Playground',
    steps: [
      'Go to step 6, "Playground".',
      'Press the + and choose "Draw a wall", or open "Walls and obstacles".',
      'Drag on the drawing to lay a wall down; the curved tool lays an arc.',
      'Each wall has a material under "Made of", and things grip it by their own material against it.',
      'Drop an object above it and press Play.',
    ],
  },
  {
    id: 'cannon',
    title: 'Fire something at a target',
    category: 'Playground',
    steps: [
      'Go to step 6, "Playground".',
      'Open "Cannons" and add one.',
      'Set the angle and the speed it leaves at.',
      'Build a wall to aim at, then press Play.',
      'At Advanced, open the cannon\'s own advanced fold to change what it fires.',
    ],
  },
  {
    id: 'bounce',
    title: 'Make things bounce off each other, or not',
    category: 'Playground',
    steps: [
      'Go to step 5 or 6, where there is more than one object.',
      'Open "Collisions" — it is there from Advanced.',
      'Bounciness of 1 keeps all the energy; 0 means they stop dead together.',
      'Either way the total momentum is unchanged through the impact. Watch the '
        + '"Total momentum" tile as they hit.',
    ],
  },
  {
    id: 'achievements',
    title: 'See what there is left to find',
    category: 'Getting going',
    steps: [
      'Open "How to use" at the right-hand end of the step bar.',
      'Scroll to "Things to find" at the bottom.',
      'Anything already found shows what it was; anything not shows a hint.',
      'Nothing is locked behind them and nothing is scored \u2014 they are a way of being '
        + 'told what a thing is for at the moment you do it.',
    ],
  },
  {
    id: 'share',
    title: 'Send someone exactly what is on your screen',
    category: 'Keeping it',
    steps: [
      'Press "Share link" at the bottom of the page.',
      'The whole experiment is packed into the part of the link after the "#", '
        + 'which browsers never send to a server.',
      'Paste it anywhere. Opening it rebuilds this screen.',
    ],
  },
  {
    id: 'save',
    title: 'Keep an experiment and come back to it',
    category: 'Keeping it',
    steps: [
      'Press "Save project" in the header to download it as a file on your own machine.',
      'Press "Load project" to read one back.',
      'Nothing is uploaded anywhere, so the file is the only copy — keep it somewhere you will find it.',
    ],
  },
  {
    id: 'export',
    title: 'Get the numbers or the picture out',
    category: 'Keeping it',
    steps: [
      'CSV at the bottom of the page downloads the measurements as a spreadsheet.',
      'SVG and PNG download the drawing.',
      'Print / PDF makes a sheet — choose "Save as PDF" as the destination in the dialog.',
      'At Advanced, "The drawing" lets you pick what goes on that sheet.',
    ],
  },
];

/* ----------------------------------------------------------------- FAQ -- */

export const FAQS = [
  {
    q: 'Does changing the level change the answer?',
    a: 'No. Every step of the simulation runs at every level, and a control hidden at Simple '
      + 'keeps whatever it was set to. The level decides how much is shown and nothing else.',
  },
  {
    q: 'Why did the panel I was using fold up when I opened another one?',
    a: 'The panels are an accordion — one open at a time — because a dozen open at once buries '
      + 'the one you are in below the fold. A folded panel is still in force; nothing it '
      + 'holds is reset or ignored.',
  },
  {
    q: 'Why does the object sometimes disappear from the drawing?',
    a: 'The view follows the scene, and one thing arcing away pulls it out until everything '
      + 'is a speck. Press Home to centre on the object at the zoom you are already at.',
  },
  {
    q: 'Something went so fast I could not see it. What do I do?',
    a: 'Two ways. Turn the playback speed down on the bar under the drawing, which also '
      + 'records finer so you can scrub back through it. Or change the fluid to water, '
      + 'which slows the scene down physically rather than just visually.',
  },
  {
    q: 'What does the object popping mean?',
    a: 'It has been held under more than a thousand times Earth gravity by a sustained force '
      + '— a contact it cannot get out of, not an impact. Real matter does not survive that, '
      + 'and neither does the model, so it stops rather than showing a number that means nothing.',
  },
  {
    q: 'Is the physics real, or is it approximated?',
    a: 'Both, and the app says which is which. Every panel has "What this simulation is doing", '
      + 'which separates the reality from the model, the assumptions and the approximations — '
      + 'and an approximation that is switched on is flagged rather than buried.',
  },
  {
    q: 'Why does a heavy object fall at the same rate as a light one?',
    a: 'Because the object\'s own mass cancels: the pull is G·m₁·m₂/r², and dividing by m₁ to '
      + 'get the acceleration removes it. The equation panel at step 3 shows that line by line.',
  },
  {
    q: 'How far back can I scrub, and does the recording lose anything?',
    a: 'Five minutes at normal speed by default. What degrades at coarser rates is only '
      + 'fast-reversing quantities like a velocity through a bounce; height, position and the '
      + 'energy totals stay within 0.6% at every rate. At Expert, "What gets recorded" prints '
      + 'the measured error beside each rate and lets you change it.',
  },
  {
    q: 'Does anything I do here leave my browser?',
    a: 'No. There is no account, no analytics and no server. Saving downloads a file to your '
      + 'machine; a share link carries the experiment in the part of the URL after the "#", '
      + 'which browsers never transmit.',
  },
  {
    q: 'I have changed too much. How do I start again?',
    a: 'Reset at the bottom of the page puts everything back to the defaults. It does not touch '
      + 'any project file you have saved.',
  },
  {
    q: 'Why has my floor moved?',
    a: 'Because the world underfoot is a fluid rather than a solid, set in "The surface" '
      + '(tap below the line). That turns the floor into a *surface*, with three and a half '
      + 'metres of liquid below it and a bed under that. Things fall into it rather than onto '
      + 'it, and come to rest either at the surface or on the bottom, depending on their '
      + 'density. Choose Solid to put the floor back at the top.',
  },
  {
    q: 'Why do two objects slide differently on the same floor?',
    a: 'Because friction belongs to the pair of materials touching, not to the floor alone. '
      + 'Rubber on dry concrete grips at μs 1.0; steel on the same concrete grips less. Each '
      + 'object is paired with the floor by its own material, and the surface panel lists the '
      + 'μ for each. Where nobody has published a figure for a pair, the value is an estimate '
      + 'from the two materials and says so.',
  },
  {
    q: 'What is the sag at the bottom left?',
    a: 'How far the planet\'s surface curves away from a straight line across the width you '
      + 'are looking at. On Earth, across a few metres, it is a few millionths of a metre — '
      + 'far below a pixel, which is why the ground looks flat. Tap it for the radius, and '
      + 'zoom out to watch it grow.',
  },
  {
    q: 'How far under the surface should something float?',
    a: 'Its own density divided by the liquid’s, as a fraction of its volume. Pine '
      + 'at 500 kg/m³ in water at 997 floats half submerged; balsa at 160 floats with '
      + 'a sixth of itself under. That is also why a ship’s waterline moves when it is '
      + 'loaded — nothing about the ship changed except how heavy it is.',
  },
  {
    q: 'Can I use it in dark mode?',
    a: 'Yes. The disc at the right of the header cycles the theme through auto, light and dark. '
      + 'Auto follows whatever your machine is set to. Set it explicitly before screen-recording, '
      + 'so the capture does not depend on the machine it was made on.',
  },
];

/* ---------------------------------------------- the ideas, and the finds -- */

/** The handful of ideas that make the rest of the app obvious. */
export const CONCEPTS = [
  {
    name: 'One bench, six steps',
    what: 'Not six topics. Each step adds something to the same object, and nothing resets — '
      + 'the mass you set in step 1 is still the mass in step 6.',
  },
  {
    name: 'Three levels of detail',
    what: 'Simple, Advanced, Expert change how much is on screen and never what is computed.',
  },
  {
    name: 'The sidebar changes it, the page reports it',
    what: 'Everything on the right is something you set. Everything on the left is the '
      + 'experiment answering back. Full screen, the same holds: tap a thing to set it, '
      + 'and the drawing answers.',
  },
  {
    name: 'Reality, model, assumption, approximation',
    what: 'The app keeps those four apart and says which is which, so you can always find out '
      + 'which parts of what you are watching are physics.',
  },
  {
    name: 'One recording, read twice',
    what: 'The drawing and the graphs read the same store, keyed on time — which is why they '
      + 'can never disagree about what happened.',
  },
];

/** The things you would never find from a label. */
export const FEATURES = [
  {
    name: 'The object can pop',
    where: 'Anywhere · the banner above the drawing',
    what: 'Held under more than 1,000 g by a sustained force and it stops, rather than '
      + 'reporting a number that has stopped meaning anything.',
  },
  {
    name: 'Slowing down records finer',
    where: 'The bar under the drawing',
    what: 'The playback speed is read as intent: 0.1× records every physics step, so a '
      + 'stretch you slowed down for is dense on the timeline when you scrub back through it.',
  },
  {
    name: 'The recording trade is yours to set',
    where: 'Expert · "What gets recorded"',
    what: 'A table of each sample rate against how far it understates the sharpest peak — '
      + 'measured, not asserted — and the controls to change it.',
  },
  {
    name: 'Typed numbers accept what you would write',
    where: 'Every number field',
    what: '1500, 1.5k and 1 500 all mean the same thing, and a value copied out of a readout '
      + 'can be pasted straight back in.',
  },
  {
    name: 'Sliders are sized by the subject',
    where: 'The push, the object',
    what: 'The force slider\'s range follows the object\'s mass, so the same drag feels the '
      + 'same on a gram and on a tonne.',
  },
  {
    name: 'Every equation carries its conditions',
    where: 'Advanced · the panels at the bottom',
    what: '"Holds when" sits under the formula, not in a footnote. At Expert each one also '
      + 'names the wider statement it is a special case of.',
  },
  {
    name: 'What this simulation is doing',
    where: 'The bottom of the page',
    what: 'The reality, the model, the assumptions and the approximations, kept apart, each '
      + 'with why it is there and what would happen without it.',
  },
  {
    name: 'Things to find',
    where: 'How to use \u00b7 the bottom of the page',
    what: 'Sixteen of them, each marking something the bench does that you would not find '
      + 'from a label. They fire once, when you do the thing, and carry a sentence saying '
      + 'what you just found.',
  },
  {
    name: 'Underfoot can be solid, fluid or nothing',
    where: 'From step 4 · tap below the line, or "The surface"',
    what: 'Solid is a floor, made of a material you choose. Fluid is no floor: things fall in '
      + 'and settle by density, so buoyancy in the fluid above and the fluid below can be compared. '
      + 'Vacuum takes the planet away entirely.',
  },
  {
    name: 'Friction belongs to the pair',
    where: 'From step 4 · "The surface", and each wall',
    what: 'The floor and every wall have a material, every object has one, and μ is that of '
      + 'the pair touching. Pairs with no published figure are estimated and marked so.',
  },
  {
    name: 'Masses in any unit',
    where: 'Every mass box',
    what: 'Type "100 kg", "2.5 t" or "3 million t", or just a number in the unit shown. The box '
      + 'then shows the mass in the unit that reads best, so a million kilograms comes back as 1,000 t.',
  },
  {
    name: 'Materials have a tone',
    where: 'From step 4 · the ground, a liquid, each wall',
    what: 'Each material is drawn in a faint tone of its own, so a wooden wall next to a steel '
      + 'one, or water next to honey, can be told apart at a glance.',
  },
  {
    name: 'The sag across the view',
    where: 'Interactive · the chip at the bottom left',
    what: 'How far the planet curves away from straight across what you can see. Tap it for '
      + 'the radius; zoom out and the number grows.',
  },
  {
    name: 'A boulder grows into a planet',
    where: 'Step 2 · the globe button',
    what: 'A thousand tonnes swings underneath and grows to a world in about eight seconds, its '
      + 'mass counting up in tonnes while the object above it stays exactly as it was.',
  },
  {
    name: 'Steer with the keys, or a joystick',
    where: 'Step 6 · the controller button, or "Take the controls"',
    what: 'Click the drawing and the keyboard\'s arrow keys drive the object instead of scrolling the page. '
      + 'On a phone a joystick for either hand does the same, pushing harder the further you push it.',
  },
  {
    name: 'Draw your own track',
    where: 'Step 6 · "Walls and obstacles"',
    what: 'Arm the wall or arc tool and drag on the drawing. Up to a few dozen pieces, straight '
      + 'and curved.',
  },
  {
    name: 'The share link holds the whole experiment',
    where: 'The bottom of the page',
    what: 'Packed into the fragment after the "#", which browsers never send to a server. No '
      + 'account, no upload, no shortener.',
  },
  {
    name: 'Print what you choose',
    where: 'Advanced · "The drawing"',
    what: 'The sheet can carry the drawing, every input, the measurements, the graphs and the '
      + 'working — a result without its settings is not something anyone can repeat.',
  },
  {
    name: 'Examples explain themselves',
    where: 'The step bar · "Examples"',
    what: 'Eleven scenes already set up, each with what to try, what to watch and the point of '
      + 'it. Every number in those notes is pinned by a test.',
  },
];

/* -------------------------------------------------------- the first run -- */

/**
 * The app's story, in the fewest starting actions that reach a real result.
 *
 * Each one is something to *do* and deep-links to where it happens, because
 * "start here" that is not one click away is a paragraph, not a starting point.
 */
export const WELCOME = [
  {
    title: 'Watch something happen',
    what: 'There is already an object on the bench. Push it and see what that does to its speed.',
    go: { page: 'bench', stage: 'push' },
    label: 'Take me to the push',
  },
  {
    title: 'Try one that is already set up',
    what: 'Eleven examples — a marble run, a rocket to orbit, a ball dropped into a lake — '
      + 'each with a note on what to look for.',
    go: { page: 'examples' },
    label: 'Show me the shelf',
  },
  {
    title: 'Choose how much you want to see',
    what: 'Simple keeps it to what is moving. Expert shows the model itself. You can change it '
      + 'at any moment, and it never changes the answer.',
    go: { page: 'bench' },
    label: 'Back to the bench',
  },
  {
    title: 'Everything stays on your machine',
    what: 'No account and no upload. Save an experiment as a file, or send it as a link that '
      + 'carries the whole thing in the URL.',
    go: { page: 'guide' },
    label: 'Open the guide',
  },
];

/** The categories the how-tos fall into, in the order they are written. */
export const categories = () => [...new Set(HOWTOS.map((h) => h.category))];

/* ----------------------------------------------- what the footer holds -- */

/**
 * The three panels every Detronics app carries in its footer.
 *
 * Plain data, like everything else here, and deliberately short: each one
 * answers the question a reader actually has rather than reciting a policy.
 * Nothing in them is invented — the privacy text is the architecture stated
 * plainly, and the licence is the licence.
 */
export const WHATS_NEW = {
  title: "What's new",
  version: '1.33.3',
  body: [
    ['Every material in a table',
      'The table button beside any material lists them all: density, bounce, stiffness. The chosen one’s properties show under it.'],
    ['Floats settle',
      'Something floating at a surface stops bobbing in a few seconds, as the waves it makes carry the motion away.'],
    ['Bounces settle',
      'A bouncing object bounces lower each time and then comes to rest, instead of hopping for ever.'],
    ['Home follows',
      'Press Home once to fit the object, again to keep the camera on it. Press it again to stop.'],
    ['Growing the planet, in view',
      'The camera follows the second mass round, pulls back as it grows, then comes back to the object.'],
    ['Mass units',
      'Pick a unit and the number in the box is in that unit: 100 with thousand t is 100,000 t.'],
    ['Objectives on every step',
      'Steps 3 to 6 have one too: bounce it past 1 m, slide it down the slope, make it float, hit '
      + 'another object. Close one with its ✕.'],
    ['Bounce depends on both materials',
      'The softer side of an impact decides the bounce. Rubber bounces the same on any floor; '
      + 'steel rings on steel and thuds on wood.'],
    ['Friction and bounce table',
      'The table button beside the floor material lists μ and e for every material on that floor. '
      + 'The tilt is now at the top of the surface panel.'],
    ['Objectives on steps 1 and 2',
      'Step 1: get the mass to move. Step 2: get both masses to move, without pushing. The lightbulb '
      + 'shows the formula behind each, F = m · a and F = G · m₁ · m₂ / r², and the card turns '
      + 'green when you have done it.'],
    ['Masses in a unit you can read',
      'Every mass box has its unit beside it: g, kg, t, thousand t, million t and up. Type in the '
      + 'unit shown, or type one — "100 kg", "3 million t" — and the box picks the clearest unit '
      + 'afterwards. To go back down, pick a smaller unit or type a fraction.'],
    ['A short objective',
      'Step 2 says one thing — get the masses to move — and the lightbulb beside it shows the formula.'],
    ['Step 3 opens on the planet',
      'Arriving on step 3, or pressing Reset there, shows the curve of the planet across the bottom '
      + 'of the screen. Home still zooms in on the object.'],
    ['The planet is the right shape at every zoom',
      'Zoom out from the object to the whole Earth and its surface is the true curve all the way, '
      + 'wherever the view is centred, with the object sitting on top of it.'],
    ['Room to see the ball grow',
      'While the planet grows, a third of the view stays above the object, so there is always sky '
      + 'and grid to measure it against. On step 3 the height and the sag flash as they arrive.'],
    ['An objective on step 2',
      'Full screen, step 2 says what to do at the top right: make both masses heavier until they '
      + 'start to move towards each other. It ticks when gravity does it.'],
    ['New buttons flash',
      'Each step flashes the buttons it adds — the globe, the words by the line, the controller — '
      + 'so you can see what has arrived.'],
    ['You can see what things are made of',
      'The ground, a liquid underfoot and every wall carry a faint tone of their material: wood '
      + 'a little browner, steel bluer, ice paler, water blue, honey amber.'],
    ['Watch the planet grow',
      'On step 2 the view pulls back as the boulder grows, so the whole ball stays in sight until '
      + 'it turns into a horizon, then comes back to the object.'],
    ['Solid, fluid or nothing underfoot',
      'Tap below the surface line, or the word there such as "Wood \u25be". Choose Solid and a '
      + 'material, Fluid and a liquid \u2014 water, honey, glycerol or oil \u2014 or Vacuum, which '
      + 'takes the planet away. The tilt is in the same panel, with a Level button.'],
    ['Grow a planet from a boulder',
      'On step 2 the globe button grows the second mass, a thousand tonnes, into a planet over '
      + 'about eight seconds, its mass counting up in tonnes.'],
    ['A joystick on phones',
      'On the playground, the controller button picks how to steer. On a phone that includes a '
      + 'joystick for your left or right hand.'],
    ['The sag, and the small print, tidied',
      'The planet\'s curve across your view is a chip at the bottom left \u2014 tap it for the '
      + 'radius \u2014 and it lines up with the grid size. The guide\'s sections fold to their headings.'],
    ['Friction comes from both materials',
      'The floor now has a material of its own \u2014 asphalt, concrete, wood, steel, glass or ice '
      + '\u2014 and so does every wall. Each object grips it by its own material, so a rubber ball '
      + 'and a steel block on the same floor slide differently. Pairs nobody has measured say '
      + '"estimated". Water is the one liquid you can put under the line; honey and the rest '
      + 'are only the fluid everything moves through. Advanced keeps a custom \u03bc of your own.'],
    ['Above the line, and below it',
      'Tap anywhere above the surface line for the fluid around the object; tap the line or '
      + 'anywhere below it for what is underfoot \u2014 solid ground, or the water it falls into. '
      + 'Both are named at the left of the line, so you can see which is which.'],
    ['Select and move walls and cannons',
      'Tap a wall or a cannon and it lights up, with the same move handle as an object: drag '
      + 'the arrows to move it anywhere. The red bin at the top removes it.'],
    ['One cannon at a time',
      'A selected cannon opens only its own settings \u2014 a name, muzzle speed, angle and how '
      + 'often it fires. Name it, and the name is what its panel and the list call it.'],
    ['Walls you can bend back',
      'The curve slider now glides, settles on straight near the middle, and has a Straight '
      + 'button. Every wall, cannon and object in a list has its own bin.'],
    ['Locked down',
      'The page now carries a content security policy: it can load and run only its own files, '
      + 'so nothing from anywhere else can be slipped into it. Share links and saved projects '
      + 'can no longer carry anything that would run as code, and there is a way to report a '
      + 'security problem privately, in Imprint & privacy.'],
    ['Moving at means now',
      'Setting an object\u2019s position or speed in its panel used to wait for the next reset, '
      + 'so a speed set to zero sat under an object still moving at its old one. It changes '
      + 'the object at once now, and is where it starts next time too.'],
    ['Delete an object you added',
      'Select it and a red bin appears at the top of the screen. The object the bench is about '
      + 'is never offered.'],
    ['Panels and messages stay off the timeline',
      'They used to come up over Play and Reset. Both now sit above the timeline and any graph '
      + 'you are keeping on screen.'],
    ['Pan, zoom and home, always on screen',
      'In Interactive they are buttons down the right-hand side now, not only gestures nobody '
      + 'can see. Pan claims every drag while it is on, home fits the bench and holds it, and '
      + 'the scroll wheel zooms about the pointer.'],
    ['A plus for whatever this step can add',
      'Beside the step button. From step two it adds another mass; from the fluid step, '
      + 'objects; on the playground, walls and cannons too. On the first step there is nothing '
      + 'to add, so there is no button. Adding just puts the thing on the bench.'],
    ['Type a height',
      'The height of whatever you have selected sits under the corner buttons instead of behind '
      + 'them, and it is a box you can type in: the object moves to the height you give it, and '
      + 'dragging it by its handle moves the number.'],
    ['How to use sits at the end of the step bar',
      'The step bar now reads the seven steps, then Examples and Things to find, then a line '
      + 'and How to use on its own at the end — the tab about the app, fenced off from the '
      + 'subject, the same as in every Detronics app.'],
    ['Each object opens its own settings',
      'Tapping a second object opened the first one’s panel, so you were editing the wrong '
      + 'thing. Every object now opens its own fields, with its number in the heading — '
      + '"Object 2 · Sphere · 3.00 kg" — so there is no doubt which one you have '
      + 'got hold of.'],
    ['The camera cannot be outrun',
      'It still lets the object travel across the screen before it reacts — but it follows '
      + 'harder the nearer the edge the object gets, so a fast one is led rather than lost. '
      + 'Reset brings the view back over the bench, which it did not before.'],
    ['The object moves across the screen now',
      'The view used to re-fit on every frame, which pinned the object to the middle and slid '
      + 'the grid past it — a correct picture of the physics and a poor one of motion. In '
      + 'Interactive the view stays where you left it, and the object you have selected moves '
      + 'freely until it nears the edge, when the camera eases after it. Select nothing and the '
      + 'view does not move at all. Double-tap fits the bench again.'],
    ['Fields big enough that iOS leaves them alone',
      'Safari zooms into any form field whose text is under 16px — the view lurches and you '
      + 'lose your place, on every field, every time. The fields here were 14. And every button '
      + 'you press with a thumb is now at least 44px across the part that responds, including '
      + 'Play and Step, which were 38.'],
    ['Move is a handle you drag, not a button you arm',
      'Four arrows beside the object. Press them and drag, and the object follows — with '
      + 'your hand next to it rather than on top of the thing you are placing. Double-tap '
      + 'anywhere to fit the bench back on screen, and a pinch now says how wide the view is '
      + 'while you make it.'],
    ['A panel you can type in',
      'Tapping a number field used to throw the panel into the top corner and lose what you '
      + 'had typed. The first was the on-screen keyboard making the screen wider than it is '
      + 'tall, which read as a phone held sideways; the second was the panel being rebuilt '
      + 'under your fingers. Both fixed, and the panel has a margin now instead of running '
      + 'into the glass.'],
    ['Throw it, move it, pinch to zoom',
      'In Interactive, drag from an object and let go: it leaves the way you drew, at the speed '
      + 'the arrow shows while you aim. The ◀ Move button claims the next drag instead, for '
      + 'putting something somewhere. Drag from empty space to pan, and pinch to zoom about the '
      + 'point between your fingers. A tap is still a tap — a finger may wander ten pixels '
      + 'and still mean it.'],
    ['A panel shows one thing, and only that thing',
      'Tapping Properties now opens the properties: the fields, with no heading repeating what '
      + 'the panel is called and nothing else folded up underneath. Force opens the force. And '
      + 'adding an object or a cannon simply puts it on the bench — it is already in front '
      + 'of you, and tapping it opens its settings.'],
    ['One graph, kept on screen',
      'The ▦ in the bottom corner, in Interactive. Pick a graph and it sits as a thin band '
      + 'above the timeline while you watch; pick another and it swaps; put it away and the '
      + 'bench gets the height back. One at a time on purpose — two graphs on a phone are '
      + 'two unreadable graphs. It reads the same recording as the full graphs, so the thin one '
      + 'and the tall one can never disagree, and dragging across it scrubs the timeline.'],
    ['A menu for everything that is not a thing on the bench',
      'The ☰ in the top corner, in Interactive. Add an object, a cannon or a box of walls; '
      + 'draw a wall by dragging across the bench; open the list of what you have added, each '
      + 'row with a way to take it off; and reach the arrow picker and the teaching panel, '
      + 'which the page layout has room for and this one does not. It offers only what the '
      + 'step has, so it can never put a wall on a step that cannot draw one.'],
    ['Everything on the bench is tappable',
      'Not just the objects. Tap the floor for the surface and its friction, the planet beneath '
      + 'it for the world, a wall or a cannon for its own settings, and the empty air for the '
      + 'fluid you are moving through. Tapping the background puts away whatever is open first, '
      + 'so the gesture you already know still works.'],
    ['Tap a thing to change it',
      'In Interactive, tapping anything on the bench selects it and raises two buttons beside '
      + 'it — Properties above, Force to the right — and those open its own panel along the '
      + 'bottom of the screen, or down the side in landscape. Tapping the background puts it '
      + 'away. Targets are finger-sized rather than picture-sized: a ball drawn eleven pixels '
      + 'across is tappable out to twenty-two, so you do not have to aim.'],
    ['Interactive — the drawing takes the screen',
      'A fourth setting beside Simple, Advanced and Expert. It drops the page and gives the '
      + 'whole screen to the bench, with the level, the step and the way out as buttons over '
      + 'the drawing. On a 375-wide phone the drawing goes from 200 pixels to 756, and the '
      + 'scrolling goes away; turned sideways you get all 375 pixels of height instead of a '
      + '416-pixel drawing you could never see the whole of. A phone opens in it, and the X '
      + 'beside the menu leaves it for good.'],
    ['A licence that exists',
      'The app has said "MIT" since the beginning with no LICENSE file behind it. There is '
      + 'one now — MIT, © 2026 Detronics — and a test holds the panel, the file and '
      + 'package.json in step, so the app can never claim a licence it does not ship.'],
    ['The privacy claims are tested',
      'Every sentence in "Imprint & privacy" is a statement about how the app is built, so a '
      + 'test reads the shipped source and fails if one stops being true: no cookies, no '
      + 'fetch, no analytics, nothing loaded from anywhere else. That is also why there is '
      + 'no cookie banner to dismiss — there is nothing to consent to.'],
    ['Several messages fold into one',
      'Two or more notices now collapse to a single line with a count and the worst of them, '
      + 'instead of stacking above the drawing. The count re-tallies as you close them, and '
      + 'the fold unwraps itself when one is left.'],
    ['"Do not show this again"',
      'On the welcome, ticked by default — which is what it already did. Untick it and it '
      + 'comes back next time.'],
  ],
};

/**
 * The furniture that floats over the drawing in Interactive.
 *
 * In Interactive the drawing is the whole screen and there is no sidebar, no
 * header and no step bar, so the few things that must always be reachable sit
 * in the corners as round buttons over the picture. Floating rather than
 * stacked is the point: on a phone in landscape there are 375 px of height in
 * total, and a row of chrome claiming 44 of them is a ninth of the bench.
 *
 * Three live here so far — the level, the step, and the way out. Add, Remove,
 * Arrows and the graphs join them in later commits; a button that does nothing
 * yet is worse than a button that is not there, so they are not drawn.
 *
 * ## Why `<details>` rather than a popover
 *
 * A menu wants a top layer, light dismiss and a close-on-choose. `<details>`
 * gives the open state and the keyboard for free and is what `section()` and
 * `renderNotices()` already use, so the app has one disclosure idiom rather
 * than two. Light dismiss is the one piece it does not give, and that is four
 * lines at the bottom of this file.
 *
 * ## Why it is a sibling of the stage and not inside it
 *
 * `paint()` empties the stage and rebuilds the drawing on every animation
 * frame. Anything parented there would be destroyed sixty times a second along
 * with any menu the reader had open.
 */

import { el, svg } from './dom.js';

/*
 * The icons on the drawing, drawn rather than typed.
 *
 * A glyph from a font carries whatever the font thinks it looks like: the
 * graphs button was U+25A6, a square with a grid in it, which on a phone
 * renders as a plain square — a Stop button, sitting beside the transport.
 * Line drawings in `currentColor` say the same thing on every device and
 * follow the theme, which is what the brand spec asks of every icon anyway.
 */
const ICON_PATHS = {
  plus: ['M12 5v14', 'M5 12h14'],
  bulb: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3'],
  graph: ['M4 4v16h16', 'M7 15l4-5 3 3 6-7'],
  zoomIn: ['M10.5 4.5a6 6 0 1 0 0 12a6 6 0 1 0 0-12', 'M15 15l5 5', 'M10.5 8v5', 'M8 10.5h5'],
  zoomOut: ['M10.5 4.5a6 6 0 1 0 0 12a6 6 0 1 0 0-12', 'M15 15l5 5', 'M8 10.5h5'],
  home: ['M4 11.5L12 5l8 6.5', 'M6.5 10v9h11v-9'],
  follow: ['M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0', 'M12 3v4', 'M12 17v4', 'M3 12h4', 'M17 12h4'],
  pan: ['M12 3v18', 'M3 12h18', 'M9 6l3-3 3 3', 'M9 18l3 3 3-3', 'M6 9l-3 3 3 3', 'M18 9l3 3-3 3'],
  trash: ['M4 7h16', 'M9 7V4.5h6V7', 'M6.5 7l1 12.5h9l1-12.5', 'M10 11v5.5', 'M14 11v5.5'],
  globe: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M3 12h18', 'M12 3c3 3.2 3 14.8 0 18', 'M12 3c-3 3.2-3 14.8 0 18'],
  controller: [
    'M7 8h10a4 4 0 0 1 3.9 4.9l-.9 3.6a2.4 2.4 0 0 1-4.2.9L14 15h-4l-1.8 2.4a2.4 2.4 0 0 1-4.2-.9l-.9-3.6A4 4 0 0 1 7 8z',
    'M8 10.5v3', 'M6.5 12h3', 'M15.5 11.5h.01', 'M17.5 13h.01',
  ],
};

function icon(name) {
  return svg('svg', {
    width: '20', height: '20', viewBox: '0 0 24 24', 'aria-hidden': 'true',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, ICON_PATHS[name].map((d) => svg('path', { d })));
}
import { LEVELS, INTERACTIVE, levelById } from '../levels.js';
import { STAGES } from '../stages.js';
import { ACHIEVEMENTS } from '../achievements.js';

/** S, A or E — the level, in one character, because the button is 44 px. */
const INITIAL = (id) => id.charAt(0).toUpperCase();

/**
 * Which menu is open, across rebuilds.
 *
 * `render()` rebuilds this overlay whenever anything changes, and a menu that
 * shut itself because the simulation advanced would be unusable. Held in a
 * module variable rather than in state: it is where a finger is, not something
 * about the experiment, and it should not survive a reload.
 */
let openMenu = null;

function menuFor(name, { label, title, items, align = 'left' }) {
  const host = el('details', {
    class: `corner corner--${align}`,
    'data-menu': name,
    open: openMenu === name ? '' : null,
  });

  host.appendChild(el('summary', {
    class: 'corner__btn', title, 'aria-label': title, 'data-field': `corner:${name}`,
  }, label));

  const list = el('div', { class: `corner__menu corner__menu--${align}`, role: 'menu' });
  for (const item of items.filter(Boolean)) {
    list.appendChild(el('button', {
      class: `corner__item${item.current ? ' is-current' : ''}`,
      type: 'button', role: 'menuitem',
      'aria-current': item.current ? 'true' : null,
      /*
       * Prefixed, because the mode bar and the step bar are still in the
       * document in this mode — hidden, but present, and carrying the same
       * names. Two elements with one `data-field` is a lookup that silently
       * finds whichever comes first in the DOM, which is the hidden one; the
       * first time this was driven, picking Advanced from this menu pressed
       * the mode bar's chip instead and dropped out of Interactive.
       */
      'data-field': item.field ? `corner:${item.field}` : null,
      title: item.title || null,
      on: {
        click: () => {
          // Closed before the action runs: the action re-renders, and a menu
          // left open would come back open over whatever it switched to.
          openMenu = null;
          host.open = false;
          item.go();
        },
      },
    }, [
      el('span', { class: 'corner__itemLabel', text: item.label }),
      item.note ? el('span', { class: 'corner__itemNote', text: item.note }) : null,
    ].filter(Boolean)));
  }
  host.appendChild(list);

  host.addEventListener('toggle', () => {
    if (host.open) {
      // One at a time. Two open menus on a phone cover the whole bench.
      for (const other of document.querySelectorAll('.corner[open]')) {
        if (other !== host) other.open = false;
      }
      openMenu = name;
    } else if (openMenu === name) {
      openMenu = null;
    }
  });

  return host;
}

/**
 * Build the overlay.
 *
 * @param {object} spec
 * @param {object} spec.state    the live state object
 * @param {object} spec.actions  `{ setLevel, goToStage, showExamples, showGuide,
 *                                 showAchievements, leave }`
 * @returns {Node[]} the clusters, to append to the overlay host
 */
export function stageFurniture({ state, actions }) {
  const here = Math.max(0, STAGES.findIndex((s) => s.id === state.stage));
  const found = Object.keys(state.ui.found || {}).length;

  const levels = menuFor('level', {
    label: INITIAL(state.ui.level),
    title: `Showing ${levelById(state.ui.level).label.toLowerCase()} detail. `
      + 'Tap to change how much each panel says — it never changes a value.',
    items: LEVELS.map((level) => ({
      label: level.label,
      note: level.note,
      current: level.id === state.ui.level,
      field: `level:${level.id}`,
      go: () => actions.setLevel(level.id),
    })),
  });

  const steps = menuFor('step', {
    label: `${here + 1}/${STAGES.length}`,
    title: `Step ${here + 1} of ${STAGES.length} — ${STAGES[here].label}. Tap for the rest.`,
    items: [
      ...STAGES.map((stage, i) => ({
        label: `${i + 1} · ${stage.label}`,
        note: stage.ask,
        current: i === here,
        field: `stage:${stage.id}`,
        go: () => actions.goToStage(stage.id),
      })),
      { label: 'Examples', note: 'Scenes already set up, with a note on what to watch', field: 'page:examples', go: actions.showExamples },
      { label: 'How to use', note: 'How to do anything here, searched in your own words', field: 'page:guide', go: actions.showGuide },
      {
        label: `Things to find (${found}/${ACHIEVEMENTS.length})`,
        note: 'Everything this bench does that you would never find from a label',
        field: 'page:achievements',
        go: actions.showAchievements,
      },
    ],
  });

  /*
   * The way out, beside the menu and never inside it.
   *
   * A phone opens in this mode without being asked, so leaving it has to be
   * one visible tap. A mode you have to go looking for the exit to is a trap,
   * and the reader who most wants out is the one least likely to hunt.
   */
  const leave = el('button', {
    class: 'corner__btn corner__btn--plain',
    type: 'button',
    'data-field': 'corner:leave',
    title: 'Leave Interactive — back to the full page, with the sidebar',
    'aria-label': 'Leave Interactive',
    on: { click: () => actions.leave() },
  }, '✕');

  /*
   * Everything the page layout has that is not a control for one thing on the
   * bench: what you can add, what you have added, the arrow picker, and the
   * teaching panel. Each item is the step's own — built from what the step
   * has, so the menu can never offer a wall on a step that cannot draw one.
   */
  const f = actions.features || new Set();
  const drawing = state.ui.tool === 'wall';

  /*
   * Everything that can be put on the bench at this step, behind a plus.
   *
   * Its own button rather than the first items in the menu, because adding is
   * the thing a reader does most and the menu is the thing they open least.
   * The list is built from the step's own features, so it grows as the steps
   * do: a mass from step two, where a third body first means something, and
   * walls and cannons on the playground. On the first step there is nothing to
   * add, and the button is not drawn — a plus that offers nothing is a control
   * that looks broken.
   *
   * A mass until the fluid step, an object from then on: the same action, the
   * same list, named for what the step is about.
   */
  const objectsWord = f.has('fluid') ? 'an object' : 'a mass';
  const addItems = [
    f.has('objects') ? {
      label: `Add ${objectsWord}`,
      note: f.has('fluid')
        ? 'Another one on the bench, beside what is already there'
        : 'Another body for everything else to pull on, and be pulled by',
      field: 'add:object',
      go: actions.addObject,
    } : null,
    f.has('obstacles') ? {
      label: drawing ? 'Stop drawing walls' : 'Draw a wall',
      note: drawing
        ? 'Back to tapping things to change them'
        : 'Then drag across the bench to lay one down',
      current: drawing,
      field: 'add:wall',
      go: actions.toggleWallTool,
    } : null,
    f.has('obstacles') ? {
      label: 'Add a box of walls',
      note: 'Four of them, around what is on the bench',
      field: 'add:box',
      go: actions.addBox,
    } : null,
    f.has('obstacles') ? {
      label: 'Add a cannon',
      note: 'Aim it, set the shot, and it fires on a timer',
      field: 'add:cannon',
      go: actions.addCannon,
    } : null,
  ].filter(Boolean);
  const add = addItems.length ? menuFor('add', {
    label: icon('plus'),
    title: 'Put something on the bench',
    items: addItems,
  }) : null;

  /*
   * Grow the second mass into a planet — its own button on step two, because
   * it is the one thing that step builds up to, and a button in a panel is a
   * button only the curious find.
   */
  const grow = actions.canGrow ? el('button', {
    class: 'corner__btn', type: 'button', 'data-field': 'corner:grow',
    title: 'Grow the second mass into a planet', 'aria-label': 'Grow the second mass into a planet',
    on: { click: () => actions.growPlanet() },
  }, icon('globe')) : null;

  /*
   * How to take control of the object, on the playground: the same choices as
   * the panel, offered where the hands already are.
   */
  const controls = actions.controlItems?.length ? menuFor('control', {
    label: icon('controller'),
    title: 'Take control of the object',
    items: actions.controlItems,
  }) : null;

  const menu = menuFor('menu', {
    label: '☰',
    title: 'What is on the bench, the arrows, and how this works',
    align: 'right',
    items: [
      f.has('objects') ? {
        label: 'What is on the bench',
        note: 'Everything you have added, each with a way to take it off',
        field: 'open:objects',
        go: () => actions.openPanel('objects'),
      } : null,
      f.has('obstacles') ? {
        label: 'The walls',
        note: 'Each one, with a way to remove it',
        field: 'open:walls',
        go: () => actions.openPanel('walls'),
      } : null,
      f.has('obstacles') ? {
        label: 'The cannons',
        note: 'Each one, with a way to remove it',
        field: 'open:cannons',
        go: () => actions.openPanel('cannons'),
      } : null,
      {
        label: 'Arrows',
        note: 'Which forces and motions are drawn on the bench',
        field: 'open:arrows',
        go: () => actions.openPanel('arrows'),
      },
      {
        label: 'How this works',
        note: 'The idea, the formula, and that formula with your own numbers in it',
        field: 'open:explain',
        go: () => actions.openPanel('explain'),
      },
    ],
  });

  /*
   * The graphs, bottom left, above the transport's own row.
   *
   * One graph on screen at a time and the rest a tap away. Two graphs on a
   * phone are two unreadable graphs, and a drawer that shows all six at once
   * is the page layout again with extra steps.
   */
  const graphs = actions.graphs || [];
  const strip = state.ui.strip;
  const graphMenu = graphs.length ? menuFor('graphs', {
    label: icon('graph'),
    title: strip
      ? 'A graph is on screen. Tap to swap it, or to put it away.'
      : 'Keep one graph on screen while you watch',
    align: 'right',
    items: [
      ...graphs.map((g) => ({
        label: g.label.split('—')[0].trim(),
        note: g.label.includes('—') ? g.label.split('—')[1].trim() : null,
        current: g.id === strip,
        field: `graph:${g.id}`,
        go: () => actions.showGraph(g.id === strip ? null : g.id),
      })),
      strip ? {
        label: 'Put it away',
        note: 'Give the height back to the bench',
        field: 'graph:none',
        go: () => actions.showGraph(null),
      } : null,
    ],
  }) : null;

  /*
   * Pan, zoom and home, always on screen.
   *
   * Every one of them has a gesture — drag the background, pinch, double-tap —
   * and none of the gestures can be seen. A reader who has not been told about
   * them has a drawing they cannot move, and a reader with a mouse has no pinch
   * at all. The buttons are the version that can be found by looking.
   */
  const viewBtn = (name, label, field, go, pressed = null) => el('button', {
    class: 'corner__btn', type: 'button',
    title: label, 'aria-label': label, 'data-field': `view:${field}`,
    'aria-pressed': pressed === null ? null : String(pressed),
    on: { click: go },
  }, icon(name));
  const panning = state.ui.tool === 'pan';
  const following = state.view?.camera?.mode === 'follow';
  const view = el('div', { class: 'stage-ui__view' }, [
    viewBtn('pan', panning ? 'Panning: every drag moves the view. Tap to stop.' : 'Pan: make every drag move the view',
      'pan', actions.togglePan, panning),
    viewBtn('zoomIn', 'Zoom in', 'in', () => actions.zoomBy(1.5)),
    viewBtn('zoomOut', 'Zoom out', 'out', () => actions.zoomBy(1 / 1.5)),
    following
      ? viewBtn('follow', 'Following the object. Tap to stop.', 'home', actions.fitView, true)
      : viewBtn('home', 'Home: fit the object on screen. Tap again to follow it.', 'home', actions.fitView),
  ]);

  /*
   * How high the selected thing is — below the corner buttons rather than
   * behind them, where the drawing used to print it.
   *
   * An input, where there is a floor to be above: type a height and the thing
   * moves to it; drag it with its handle and the number follows. Off the floor
   * — in orbit, in space — it is a reading rather than a setting, because
   * "height" there is a distance to a surface the reader cannot place things
   * against.
   */
  const height = el('label', { class: 'readout-height', hidden: true }, [
    el('span', { class: 'readout-height__label', text: 'Height' }),
    el('input', {
      class: 'input readout-height__input', type: 'text', inputmode: 'decimal',
      'data-field': 'readout:height', 'aria-label': 'Height above the ground, in metres',
      on: {
        change: (e) => actions.setHeight(e.target.value),
        /*
         * Enter commits, explicitly. Leaving it to the blur that follows works
         * only when the browser counts the edit as a change, and a value set any
         * other way than by typing is not counted — which is how Enter appeared
         * to do nothing in the number fields before.
         */
        keydown: (e) => {
          if (e.key !== 'Enter') return;
          actions.setHeight(e.target.value);
          e.target.blur();
        },
      },
    }),
    el('span', { class: 'readout-height__unit', text: 'm' }),
  ]);

  return [
    /*
     * What the view is doing, for a moment, while two fingers are in the way
     * of reading the grid.
     */
    el('div', { class: 'zoom-said', hidden: true, 'aria-live': 'polite' }),
    el('div', { class: 'stage-ui__cluster stage-ui__cluster--tl' }, [levels, steps, add, grow, controls].filter(Boolean)),
    height,
    el('div', { class: 'stage-ui__cluster stage-ui__cluster--tr' }, [menu, leave]),
    /*
     * What this step is asking for, under the menu and the ✕, until it is
     * done — then a tick for a moment, and gone.
     */
    actions.goal ? el('div', {
      class: `objective${actions.goal.met ? ' is-met' : ''}`,
      'data-field': `objective:${state.stage}`,
      role: 'status',
    }, [
      el('div', { class: 'objective__head' }, [
        el('span', { class: 'objective__label', text: actions.goal.met ? '✓ Done' : 'Objective' }),
        actions.goal.hint ? el('button', {
          class: 'objective__toggle', type: 'button', 'data-field': 'objective:hint',
          title: 'Hint', 'aria-label': 'Hint', 'aria-expanded': String(goalHintOpen),
          on: {
            click: (event) => {
              goalHintOpen = !goalHintOpen;
              const card = event.currentTarget.closest('.objective');
              card.querySelector('.objective__hint').hidden = !goalHintOpen;
              event.currentTarget.setAttribute('aria-expanded', String(goalHintOpen));
            },
          },
        }, icon('bulb')) : null,
        el('button', {
          class: 'objective__toggle objective__close', type: 'button', 'data-field': 'objective:close',
          title: 'Close the objective', 'aria-label': 'Close the objective',
          on: { click: () => actions.closeGoal?.() },
        }, '✕'),
      ]),
      el('span', { class: 'objective__text', text: actions.goal.text }),
      actions.goal.hint
        ? el('div', { class: 'objective__hint', hidden: !goalHintOpen, text: actions.goal.hint })
        : null,
    ]) : null,
    /*
     * Delete, top centre, and only while something that can go is selected.
     *
     * Not on the object and not among its satellites: a destructive button
     * under the thumb that is placing or pushing the thing is a mistake waiting
     * to happen. Up here it is a deliberate reach, red so it cannot be taken
     * for anything else, and absent the rest of the time so it is never a
     * button that does nothing. The main object is never offered: the bench is
     * about it, and every step needs it.
     */
    actions.canDelete ? el('div', { class: 'stage-ui__cluster stage-ui__cluster--tc' }, [
      el('button', {
        class: 'corner__btn corner__btn--danger', type: 'button',
        'data-field': 'corner:delete',
        title: `Take ${actions.deleteName || 'it'} off the bench`,
        'aria-label': `Take ${actions.deleteName || 'it'} off the bench`,
        on: { click: () => actions.deleteSelected() },
      }, icon('trash')),
    ]) : null,
    /*
     * Bottom right, not bottom left: the drawing prints its grid size in the
     * bottom-left corner, and the transport's Play button is below. The first
     * placement covered Play outright, so the bench could not be started.
     */
    el('div', { class: 'stage-ui__cluster stage-ui__cluster--br' }, [view, graphMenu].filter(Boolean)),
  ].filter(Boolean);
}

/*
 * Which sheet is open, across rebuilds, and nothing else about it.
 *
 * Every edit inside the sheet re-renders the app, which rebuilds this overlay.
 * Without remembering, changing a mass would close the panel the mass was
 * changed in. The *contents* are rebuilt from live state every time, like the
 * sidebar's are; only the fact that it is open survives.
 */
let openSheet = null;

/**
 * The buttons beside the selected thing.
 *
 * **Beside it, never on it.** A control drawn on top of the object hides the
 * object it edits, under the reader's own thumb — and the thing you are about
 * to change is the thing you most need to watch.
 *
 * Built when the selection changes, not per frame: `paint` runs sixty times a
 * second and rebuilding a button that often means it cannot be pressed. Only
 * its `transform` is written per frame, by `placeSatellites`.
 */
function satellites(actions) {
  const arm = (dir, glyph, label, field, go) => el('button', {
    class: `satellite satellite--${dir}`, type: 'button',
    'data-field': `satellite:${field}`,
    title: label, 'aria-label': label,
    on: { click: go },
  }, [
    el('span', { class: 'satellite__glyph', 'aria-hidden': 'true', text: glyph }),
    el('span', { class: 'satellite__label', text: label }),
  ]);

  /*
   * Move is a handle, not a button.
   *
   * It was a button that armed the next drag, and arming is a mode: you have
   * to remember you are in it, and the thing you then drag is the object —
   * which means your finger is on top of the object while you place it. A
   * handle is the way every drawing program has done this for thirty years.
   * Press the arrows, drag, let go; the object moves and your hand is beside
   * it the whole time, never over it.
   *
   * It is a `div` rather than a `button` because it is never clicked: a
   * button that does nothing on click but something on drag is a button that
   * lies about itself. The keyboard reaches the same thing through the
   * position fields in Properties.
   */
  const handle = el('div', {
    class: 'satellite satellite--left satellite--handle',
    'data-field': 'satellite:move',
    role: 'img',
    'aria-label': 'Drag to move it',
    title: 'Drag to move it',
    on: { pointerdown: (event) => actions.grabMove(event) },
  }, [
    el('span', { class: 'satellite__glyph', 'aria-hidden': 'true', text: '✥' }),
  ]);

  return el('div', { class: 'satellites', id: 'satellites', hidden: true }, [
    arm('up', '▲', 'Properties', 'object', () => actions.openSheet('object')),
    actions.canPush
      ? arm('right', '▶', 'Force', 'push', () => actions.openSheet('push'))
      : null,
    handle,
  ].filter(Boolean));
}

/**
 * Move the cluster to a point, or hide it.
 *
 * Called from the paint loop, so it writes one style and reads nothing: a
 * measurement here would force the browser to finish laying the page out,
 * sixty times a second.
 *
 * @param {Node} host   the overlay
 * @param {{x:number,y:number}|null} at  overlay-relative pixels
 * @param {{w:number,h:number}} bounds   the overlay's own box, for clamping
 */
export function placeSatellites(host, at, bounds) {
  const node = host?.querySelector('.satellites');
  if (!node) return;
  if (!at) { node.hidden = true; return; }

  /*
   * Clamped inside the overlay, because an object at the edge of the bench —
   * or off it entirely, which happens the moment anything is thrown — would
   * otherwise take its buttons with it and leave nothing to press.
   */
  const pad = 56;
  const x = Math.min(Math.max(at.x, pad), Math.max(pad, (bounds?.w ?? 0) - pad));
  const y = Math.min(Math.max(at.y, pad), Math.max(pad, (bounds?.h ?? 0) - pad));
  node.hidden = false;
  node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

/**
 * The panel of controls for whatever was tapped.
 *
 * A **non-modal** `<dialog>`: it sits in the top layer, so it escapes every
 * clipping context on the page without a z-index fight, but it does not put a
 * backdrop over the bench. That matters more than it sounds — the reason to
 * change a mass is to watch what the change does, and a modal would cover the
 * one thing worth looking at while doing it.
 *
 * @param {Node} host
 * @param {object} spec  `{ title, nodes, onClose }`
 */
function buildSheet(host, { title, nodes, onClose }) {
  const panel = el('dialog', { class: 'sheet', id: 'sheet' }, [
    el('div', { class: 'sheet__head' }, [
      el('h2', { class: 'sheet__title', text: title }),
      el('button', {
        class: 'sheet__close', type: 'button',
        'data-field': 'sheet:close', title: 'Done', 'aria-label': 'Done',
        on: { click: () => onClose() },
      }, '✕'),
    ]),
    el('div', { class: 'sheet__body' }, nodes),
  ]);
  host.appendChild(panel);
  // `show`, not `showModal`: no backdrop, and the bench stays live behind it.
  if (!panel.open) panel.show();
  return panel;
}

/** What is open, so the app can rebuild it after a state change. */
export const sheetOpen = () => openSheet;

/** Open, change or close the sheet. `null` closes it. */
export function setSheet(target) { openSheet = target; }

/**
 * Replace the overlay's contents. A no-op when the host is not there.
 *
 * The sheet is *kept* rather than rebuilt with the rest, for two reasons that
 * both showed up the first time somebody typed into it on a phone:
 *
 *   A new `<dialog>` is a new element, and an element that has just been
 *   created has not been laid out. Replacing it mid-edit made the panel jump
 *   across the screen.
 *
 *   An input that is removed never fires `blur`, and `blur` is what commits a
 *   typed number. So anything that caused a render while a field had focus —
 *   including moving a slider in the same panel — threw away what had been
 *   typed into it, and Enter appeared not to work.
 *
 * So: while the focus is inside the sheet, its contents are left exactly as
 * they are. The reader is mid-sentence; nothing else on screen needs saying
 * badly enough to interrupt them.
 */
/*
 * When each button was first on screen, so the ones a step adds can flash.
 *
 * The overlay is rebuilt on every render, so a class added once would be
 * gone a frame later. Instead each render looks up how long the button has
 * been there and starts the animation that far in. Everything on screen the
 * first time the overlay draws counts as old: flashing the whole interface
 * on arrival would point at nothing.
 */
let firstSeen = null;

/* Whether the objective's hint is open, across rebuilds. */
let goalHintOpen = false;
const FLASH_MS = 1800;

function markNew(nodes, { hold = false } = {}) {
  const now = performance.now();
  const arriving = !firstSeen;
  if (arriving) firstSeen = new Map();
  for (const node of nodes) {
    const key = node.dataset.flash || node.dataset.field;
    if (!key) continue;
    // Held: on screen, but not yet where it belongs, so not counted as seen.
    if (hold && !firstSeen.has(key)) continue;
    if (!firstSeen.has(key)) firstSeen.set(key, arriving ? -Infinity : now);
    const age = now - firstSeen.get(key);
    const fresh = age < FLASH_MS;
    /*
     * The delay only when the flash starts on this node. A node kept between
     * frames is already running it, and moving the delay every frame would
     * run it at double speed.
     */
    if (fresh && !node.classList.contains('is-new')) {
      node.classList.add('is-new');
      node.style.animationDelay = `-${Math.round(age)}ms`;
    } else if (!fresh && node.classList.contains('is-new')) {
      node.classList.remove('is-new');
      node.style.animationDelay = '';
    }
  }
}

/*
 * A rebuild can set off another: moving a focused box blurs it, the blur
 * commits what was typed, and the commit renders. Run that one after this one
 * instead of inside it, where it pulled nodes out from under this one.
 */
let building = false;
let queued = null;

export function renderStageUI(host, spec) {
  if (!host) return;
  if (building) { queued = [host, spec]; return; }
  building = true;
  try { rebuildStageUI(host, spec); } finally { building = false; }
  if (queued) { const [h, s] = queued; queued = null; renderStageUI(h, s); }
}

function rebuildStageUI(host, spec) {

  /*
   * "Typing" means a field, not merely focus inside the panel.
   *
   * Tested against `contains(activeElement)` first, which is true of the close
   * button the instant it is pressed — so closing the sheet kept it instead.
   * The rule is about not pulling an edit out from under someone, and only an
   * editable control can have an edit in progress.
   */
  const existing = host.querySelector('.sheet');
  const active = document.activeElement;
  const isField = !!active && (active.tagName === 'INPUT' || active.tagName === 'SELECT'
    || active.tagName === 'TEXTAREA' || active.isContentEditable);
  // Left where it is, not lifted out and put back: moving a focused box
  // blurs it, and a blur commits a number that is half typed.
  const keep = isField && existing?.contains(active) ? existing : null;

  /*
   * The height readout is a field too, and the same rule holds: a render while
   * somebody is typing a height must not replace the box they are typing in.
   */
  const oldHeight = host.querySelector('.readout-height');
  const keepHeight = isField && oldHeight?.contains(active) ? oldHeight : null;
  if (keepHeight) keepHeight.remove();

  const edges = [...host.querySelectorAll('.edge-word, .edge-sag')];
  for (const node of edges) node.remove();
  for (const child of [...host.childNodes]) if (child !== keep) child.remove();
  // Everything new goes in under the panel being typed in, which stays on top.
  const put = (node) => (keep ? host.insertBefore(node, keep) : host.appendChild(node));
  for (const node of stageFurniture(spec)) put(node);
  for (const node of edges) put(node);
  put(satellites(spec.actions));
  // The delete button is excluded: it comes and goes with every selection.
  markNew(host.querySelectorAll('.stage-ui__cluster:not(.stage-ui__cluster--tc) > .corner__btn, '
    + '.stage-ui__cluster:not(.stage-ui__cluster--tc) > .corner > .corner__btn, .stage-ui__view > .corner__btn, .objective'));
  if (keepHeight) host.querySelector('.readout-height')?.replaceWith(keepHeight);

  if (keep) {
    /*
     * The panel itself is left alone, but its heading still has to tell the
     * truth: it carries the mass, and the mass is what is being typed. Set as
     * text on the node that is already there rather than by rebuilding it, so
     * nothing the caret is in gets replaced.
     */
    const title = keep.querySelector('.sheet__title');
    if (title && spec.sheet?.title) title.textContent = spec.sheet.title;
    return;
  }
  if (openSheet && spec.sheet) {
    buildSheet(host, {
      title: spec.sheet.title,
      nodes: spec.sheet.nodes,
      onClose: () => spec.actions.closeSheet(),
    });
  }
}

/*
 * Light dismiss, the one thing `<details>` does not bring with it.
 *
 * Wired once, at the document, because the menus are rebuilt constantly and a
 * listener per menu would be a listener leak per render. `pointerdown` rather
 * than `click`, so the menu is gone before whatever was tapped reacts.
 */
document.addEventListener('pointerdown', (event) => {
  for (const open of document.querySelectorAll('.corner[open]')) {
    if (!open.contains(event.target)) {
      open.open = false;
      openMenu = null;
    }
  }
}, true);

/**
 * Show the selected thing's height, or hide the readout.
 *
 * Called from the paint loop, so it writes and never measures — and it never
 * overwrites a value somebody is in the middle of typing.
 *
 * @param {Node} host
 * @param {{value:number, editable:boolean}|null} reading
 */
export function showHeight(host, reading, growing = false) {
  const box = host?.querySelector('.readout-height');
  if (!box) return;
  if (!reading || !Number.isFinite(reading.value)) { box.hidden = true; return; }
  box.hidden = false;
  // A height above a world is new on the step the world arrives.
  box.dataset.flash = reading.world ? 'height:world' : 'height:free';
  markNew([box], { hold: growing });
  const input = box.querySelector('input');
  input.readOnly = !reading.editable;
  box.classList.toggle('is-reading', !reading.editable);
  if (document.activeElement !== input) {
    input.value = reading.value < 10 ? reading.value.toFixed(2) : reading.value.toFixed(1);
  }
}

/*
 * Whether the sag chip is showing its full explanation, across rebuilds.
 */
let horizonOpen = false;

/**
 * The words either side of the surface line, and the planet's sag, as buttons.
 *
 * "Wood ▾" says two things at once: what the ground is made of, and that it
 * can be changed — the ▾ is the part a phone needs, with no pointer to hover.
 * A tap opens the same panel as tapping the ground itself. The sag shows one
 * number, the one that changes as you zoom, and explains itself when tapped.
 *
 * Called on every paint, because they follow the line as the view moves and
 * the sag as the planet grows. So each is made once and then only has its
 * words and position written: a button rebuilt sixty times a second is a
 * button that cannot be pressed.
 */
export function renderEdgeWords(host, spec) {
  if (!host) return;
  const m = spec.media;
  const word = (where, text, tip, go) => {
    let node = host.querySelector(`.edge-word--${where}`);
    if (!text || !m) { node?.remove(); return; }
    if (!node) {
      node = el('button', {
        class: `edge-word edge-word--${where}`, type: 'button', 'data-field': `edge:${where}`,
        on: { click: () => node.onGo?.() },
      }, [el('span', { class: 'edge-word__text' }), el('span', { class: 'edge-word__caret', 'aria-hidden': 'true', text: '▾' })]);
      host.appendChild(node);
    }
    node.onGo = go;
    const label = node.querySelector('.edge-word__text');
    if (label.textContent !== text) label.textContent = text;
    node.title = tip;
    node.setAttribute('aria-label', `${text}. ${tip}`);
    // From the stage's top; the overlay starts --space-2 below it.
    node.style.top = `calc(${Math.round(m.lineY)}px - var(--space-2))`;
  };
  word('above', m?.above, 'Click to change what the air is made of', spec.openAir);
  word('below', m?.below, 'Click to change what the ground is made of', spec.openGround);
  markNew(host.querySelectorAll('.edge-word'));

  const h = spec.horizon;
  let box = host.querySelector('.edge-sag');
  if (!h) { box?.remove(); return; }
  if (!box) {
    box = el('div', { class: 'edge-sag' }, [
      el('p', { class: 'edge-sag__more', hidden: true }),
      el('button', {
        class: 'edge-sag__chip', type: 'button', 'data-field': 'edge:sag',
        on: {
          click: () => {
            horizonOpen = !horizonOpen;
            paintSag(box);
          },
        },
      }),
    ]);
    host.appendChild(box);
  }
  box.facts = h;
  paintSag(box);
  markNew([box.querySelector('.edge-sag__chip')], { hold: spec.growing });
}

function paintSag(box) {
  const h = box.facts;
  const chip = box.querySelector('.edge-sag__chip');
  const more = box.querySelector('.edge-sag__more');
  if (chip.textContent !== h.short) chip.textContent = h.short;
  chip.title = h.full;
  chip.setAttribute('aria-expanded', String(horizonOpen));
  box.classList.toggle('is-open', horizonOpen);
  more.hidden = !horizonOpen;
  if (more.textContent !== h.full) more.textContent = h.full;
}

/**
 * The on-screen joystick, for steering on a phone.
 *
 * Kept outside the overlay, which is rebuilt on every render: a joystick
 * rebuilt under a thumb drops the thumb — removing an element releases its
 * pointer capture — so this one is made once and only moved when the side
 * changes. A finger on it never pans or zooms the view, and Play and the
 * other buttons stay usable with the other hand.
 */
let stickNode = null;
export function renderJoystick(wrap, { side, onStick }) {
  if (!wrap) return;
  if (!side) {
    stickNode?.remove();
    stickNode = null;
    return;
  }
  if (stickNode && stickNode.dataset.side === side && stickNode.isConnected) return;
  stickNode?.remove();

  const knob = el('div', { class: 'joystick__knob' });
  const arrows = svg('svg', { class: 'joystick__arrows', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    ['M50 8l-7 9h14z', 'M50 92l-7-9h14z', 'M8 50l9-7v14z', 'M92 50l-9-7v14z'].map((d) => svg('path', { d })));
  const node = el('div', {
    class: `joystick joystick--${side}`, 'data-side': side, 'data-field': 'joystick',
    role: 'application', 'aria-label': 'Joystick: drag to steer the object',
  }, [arrows, knob]);

  let active = null;
  const move = (event) => {
    const box = node.getBoundingClientRect();
    const ring = box.width / 2;
    let dx = (event.clientX - (box.left + ring)) / ring;
    let dy = (event.clientY - (box.top + ring)) / ring;
    const far = Math.hypot(dx, dy);
    if (far > 1) { dx /= far; dy /= far; }
    knob.style.transform = `translate(${(dx * 36).toFixed(1)}px, ${(dy * 36).toFixed(1)}px)`;
    onStick(dx, -dy);
  };
  const stop = () => {
    active = null;
    knob.style.transform = '';
    node.classList.remove('is-held');
    onStick(0, 0);
  };
  node.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    active = event.pointerId;
    // Capture keeps the drag even when the thumb slides off the ring; a
    // browser that refuses it still steers, it just stops at the edge.
    try { node.setPointerCapture?.(event.pointerId); } catch { /* see above */ }
    node.classList.add('is-held');
    move(event);
  });
  node.addEventListener('pointermove', (event) => { if (event.pointerId === active) move(event); });
  node.addEventListener('pointerup', (event) => { if (event.pointerId === active) stop(); });
  node.addEventListener('pointercancel', (event) => { if (event.pointerId === active) stop(); });
  node.addEventListener('lostpointercapture', () => { if (active !== null) stop(); });

  wrap.appendChild(node);
  stickNode = node;
}

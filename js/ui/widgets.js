/**
 * The small reusable pieces of interface: sections, numeric fields, stat tiles,
 * banners. Nothing here knows any physics — it is the vocabulary the labs are
 * written in.
 *
 * Two things every control does, because the shell rebuilds the whole sidebar
 * on every edit:
 *
 * - it carries a stable `data-field` name, so the caret can be put back where
 *   it was afterwards;
 * - it commits on `change`, never on `input`. Committing mid-interaction
 *   replaces the very element being used, so a drag dies on the first pixel.
 */

import { el, svg as svgEl, field, infoIcon, select, chips } from './dom.js';
import { readNumber, MASS_UNITS, pickMassUnit, showMass, parseMass } from '../quantity.js';
import { fmtFixed } from '../format.js';

/**
 * `parseEng` is the shared Detronics number parser — `1500`, `1.5k`, `1k5` all
 * arrive as 1500 — but it was written for component values, which are never
 * negative. Velocities and accelerations are, constantly, so the sign is peeled
 * off here and put back afterwards. It also accepts the typographic minus the
 * readouts emit, so a value can be copied out of a stat tile and pasted back in.
 */
export function parseNumber(text) {
  if (typeof text === 'number') return Number.isFinite(text) ? text : null;
  if (typeof text !== 'string') return null;
  const cleaned = text.trim()
    .replace(/\s*(m\/s²|m\/s2|m\/s|kg·m\/s|kg|N·m|N|J|W|s|m|deg|degrees?|°|rad|rpm)\s*$/i, '')
    .trim();
  const negative = /^[-−–]/.test(cleaned);
  // Also reads back the "1.00 × 10⁷" the app displays large values as.
  const value = readNumber(negative ? cleaned.slice(1).trim() : cleaned);
  if (value === null) return null;
  return negative ? -value : value;
}

/* --------------------------------------------------------------- layout -- */

let sectionStore = { get: () => true, set: () => {} };
let lockStore = { get: () => false, set: () => {} };

export function configureSections(store, locks = null) {
  sectionStore = store;
  if (locks) lockStore = locks;
}

/**
 * The padlock beside a section title.
 *
 * Drawn rather than typed, like every other icon here: a line drawing in
 * `currentColor` that follows the theme. The only difference between the two
 * states is whether the shackle comes back down to the body, which is what a
 * padlock actually looks like open and shut and needs no colour to read.
 */
function lockIcon(locked) {
  return svgEl('svg', {
    viewBox: '0 0 24 24', width: '14', height: '14', 'aria-hidden': 'true',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, [
    svgEl('path', { d: 'M5.5 11 h13 v8.5 h-13 z' }),
    svgEl('path', { d: locked ? 'M8.5 11 V7.5 a3.5 3.5 0 0 1 7 0 V11' : 'M8.5 11 V7.5 a3.5 3.5 0 0 1 7 0' }),
  ]);
}

/**
 * A titled, collapsible block in the sidebar.
 *
 * `open` is where the panel *starts*, not where it is held. It used to win over
 * the remembered state on every render, which meant a panel a caller wanted
 * closed by default could never be kept open: the first click on anything
 * inside it re-rendered the sidebar and folded it away again, with the reader's
 * own choice sitting in the store being ignored.
 *
 * So a recorded state always wins, and `open` decides only what happens before
 * there is one.
 */
/**
 * A fold *inside* a panel, for the settings most readers never touch.
 *
 * Not `section` with different styling: a panel is the top level of the sidebar
 * and carries the padding and the border that go with that, and nesting one
 * inside another indents twice and reads as a mistake. This is the smaller
 * thing — a line you can open, closed by default, remembered like any panel.
 *
 * What belongs in here is the settings that are real controls but not the ones
 * the step is about. A cannon is aimed and loaded far more often than its shots
 * are re-frictioned, and three sliders about grip in the middle of that panel
 * pushed the position controls below the fold.
 */
export function subsection(title, children, { key = null, open = false } = {}) {
  const id = key || title;
  const remembered = sectionStore.get(id);
  const showing = remembered === undefined || remembered === null ? open : remembered;

  return el('details', {
    class: 'subsection',
    open: showing ? '' : null,
    'data-section': id,
    on: { toggle: (event) => sectionStore.set(id, event.target.open) },
  }, [
    el('summary', { class: 'subsection__title' }, title),
    el('div', { class: 'subsection__body' }, Array.isArray(children) ? children : [children]),
  ]);
}

/**
 * Close every other panel in the same group.
 *
 * Setting `open = false` fires each sibling's own `toggle`, which records the
 * close — so the store stays right without this having to write to it, and
 * there is no recursion, because closing is not opening.
 */
function collapseSiblings(node, group) {
  for (const other of document.querySelectorAll(`.section[data-group="${group}"]`)) {
    // A locked panel is one the reader has said to leave alone. That is the
    // whole point of the lock: one open at a time is the right default and the
    // wrong rule when you are comparing two things.
    if (other !== node && other.open && other.dataset.locked !== 'true') other.open = false;
  }
}

/** Make a list of panels an accordion: one open at a time. */
export function grouped(sections, group) {
  for (const node of sections) if (node) node.dataset.group = group;
  return sections;
}

export function section(title, children, {
  info = null, actions = null, key = null, open = null, group = null, lockable = true,
} = {}) {
  const id = key || title;
  const remembered = sectionStore.get(id);
  const showing = remembered === undefined || remembered === null
    ? (open === null ? true : open)
    : remembered;
  const locked = !!lockStore.get(id);

  /*
   * The lock, which is the escape hatch from the accordion.
   *
   * One panel open at a time is right almost always and wrong exactly when
   * somebody is comparing two things — the object against the fluid, the
   * surface against the push. Rather than weaken the default, let a reader
   * pin the panel they want to keep in view. Locked panels are never folded
   * by anything else; they still fold when their own heading is clicked,
   * because a lock is not a trap.
   */
  const lock = lockable ? el('button', {
    class: 'section__lock', type: 'button',
    'aria-pressed': String(locked),
    'data-field': `lock:${id}`,
    title: locked
      ? 'Locked open — it will stay open when you open another section'
      : 'Lock this section open',
    'aria-label': locked ? `Unlock ${title}` : `Lock ${title} open`,
    on: {
      click: (event) => {
        // Without this the click reaches the <summary> and folds the very
        // panel being pinned.
        event.preventDefault();
        event.stopPropagation();
        const node = event.currentTarget.closest('.section');
        const now = node.dataset.locked !== 'true';
        node.dataset.locked = String(now);
        lockStore.set(id, now);
        event.currentTarget.setAttribute('aria-pressed', String(now));
        event.currentTarget.title = now
          ? 'Locked open — it will stay open when you open another section'
          : 'Lock this section open';
        event.currentTarget.setAttribute('aria-label', now ? `Unlock ${title}` : `Lock ${title} open`);
        event.currentTarget.replaceChildren(lockIcon(now));
        // Locking a closed panel is asking for it open.
        if (now && !node.open) node.open = true;
      },
    },
  }, lockIcon(locked)) : null;

  return el('details', {
    class: 'section',
    open: showing ? '' : null,
    'data-section': id,
    /*
     * A group makes the panels an accordion: opening one folds the rest away.
     *
     * By the last step the sidebar is a dozen panels long, and with all of them
     * open the one being worked on is somewhere below the fold with no way to
     * see what else there is. One open at a time keeps the whole list of
     * headings in view, which is the only thing that makes a long sidebar
     * navigable. Nothing is lost by folding — a closed panel's settings are
     * still in force.
     */
    'data-group': group,
    /*
     * Always present, not only when a group was passed here.
     *
     * A caller may group a whole list in one pass after the fact
     * (`grouped()`), so at this point `group` is usually still null and
     * gating on it rendered no locks at all.
     */
    'data-locked': lockable ? String(locked) : null,
    on: {
      // Recorded, not re-rendered: collapsing a panel is not a change to the
      // experiment, and rebuilding the sidebar here would fight the animation.
      toggle: (event) => {
        sectionStore.set(id, event.target.open);
        // Read back off the node rather than the closure, so a caller can
        // group a whole list of panels in one pass instead of naming the
        // group at every one of a dozen call sites.
        const g = event.target.dataset.group;
        if (event.target.open && g) collapseSiblings(event.target, g);
      },
    },
  }, [
    el('summary', { class: 'section__title' }, [
      el('span', { class: 'section__name', text: title }),
      info ? infoIcon(info) : null,
      lock,
      actions,
    ]),
    el('div', { class: 'section__body' }, Array.isArray(children) ? children : [children]),
  ]);
}

/* --------------------------------------------------------------- fields -- */

/**
 * A number field that accepts what a person types.
 *
 * `1500`, `1.5k` and `1 500` all mean the same thing, and refusing two of them
 * is a way of being right and useless at the same time. The value is only
 * pushed upstream when it parses; while it does not, the field says so and
 * keeps what was typed.
 */
export function numberField(label, value, onChange, {
  info, hint, min = -Infinity, max = Infinity, step = null, integer = false, unit = '',
  decimals = 3, key = null,
} = {}) {
  const input = el('input', {
    class: 'input',
    type: 'text',
    inputmode: integer ? 'numeric' : 'decimal',
    value: show(value, decimals),
    autocomplete: 'off',
    spellcheck: 'false',
    'data-field': key || label,
  });

  const commit = () => {
    const parsed = parseNumber(input.value);
    if (parsed === null || !Number.isFinite(parsed)) {
      input.classList.add('input--invalid');
      return;
    }
    const clamped = Math.min(max, Math.max(min, integer ? Math.round(parsed) : parsed));
    input.classList.remove('input--invalid');
    if (clamped !== parsed) input.value = show(clamped, decimals);
    onChange(clamped);
  };

  input.addEventListener('input', () => {
    const parsed = parseNumber(input.value);
    input.classList.toggle('input--invalid', parsed === null || !Number.isFinite(parsed));
  });
  input.addEventListener('change', commit);
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { commit(); return; }
    if (!step) return;
    const direction = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const current = parseNumber(input.value) ?? 0;
    const next = Math.min(max, Math.max(min, current + direction * step * (event.shiftKey ? 10 : 1)));
    input.value = show(next, decimals);
    onChange(integer ? Math.round(next) : next);
  });

  return field(unit ? `${label} (${unit})` : label, input, { info, hint });
}

/*
 * The unit somebody picked in a mass box, kept until they next type a mass,
 * so a sidebar rebuild in between does not snap it back.
 */
const massUnitChosen = new Map();

/**
 * A mass, typed in whatever unit it reads best in, with the unit beside it.
 *
 * What is typed is in the unit shown — "100" in a tonnes box is 100 t — unless
 * a unit is typed with it: "100 kg", "3 million t". After each entry the box
 * picks the unit again, so a million kilograms comes back as "1,000 t" rather
 * than a power of ten. To go back down, pick a smaller unit from the list,
 * type a fraction (0.1 t is 100 kg), or type the unit.
 *
 * Past the ends it is clamped and shown clamped, never left red: red is only
 * for something that is not a mass at all.
 */
export function massField(label, kg, onChange, {
  info, hint, min = 1e-6, max = 1e27, key = 'mass',
} = {}) {
  let unit = massUnitChosen.get(key) || pickMassUnit(kg);
  const input = el('input', {
    class: 'input mass-field__number',
    type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false',
    value: showMass(kg, unit),
    'data-field': key,
    'aria-label': `${label}, in the unit chosen beside it`,
  });
  /*
   * Picking a unit says what the number in the box is in: 100 with "thousand t"
   * is 100,000 t. The unit picked is kept for the box; a number typed on its
   * own re-picks a readable one.
   */
  const units = select(MASS_UNITS.map((u) => ({ value: u.id, label: u.label })), unit, (id) => {
    unit = id;
    massUnitChosen.set(key, id);
    commit(true);
  }, { 'data-field': `${key}:unit`, 'aria-label': `${label} unit`, class: 'select mass-field__unit' });

  function commit(keepUnit = false) {
    const typed = parseMass(input.value, unit);
    if (typed === null || !Number.isFinite(typed)) {
      input.classList.add('input--invalid');
      return;
    }
    input.classList.remove('input--invalid');
    const clamped = Math.min(max, Math.max(min, typed));
    if (!keepUnit || clamped !== typed) {
      massUnitChosen.delete(key);
      unit = pickMassUnit(clamped);
      units.value = unit;
    }
    input.value = showMass(clamped, unit);
    if (clamped !== kg) onChange(clamped);
  }
  input.addEventListener('input', () => {
    input.classList.toggle('input--invalid', parseMass(input.value, unit) === null);
  });
  input.addEventListener('change', () => commit());
  input.addEventListener('keydown', (event) => { if (event.key === 'Enter') commit(); });

  return field(label, el('div', { class: 'mass-field' }, [input, units]), { info, hint });
}

/** Trailing zeros are noise in an input box, unlike in a live readout. */
const show = (value, decimals) => {
  if (!Number.isFinite(Number(value))) return '';
  const text = fmtFixed(Number(value), decimals);
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
};

/**
 * Is a slider being dragged right now?
 *
 * True only for the duration of the `onChange` call that an `input` event
 * makes, which is exactly the window in which the shell must not rebuild the
 * sidebar — replacing the element under the thumb ends the drag.
 *
 * A shared flag rather than an extra argument, because every one of the forty
 * or so call sites would otherwise have to forward it, and the one that forgot
 * would fail in a way nobody would notice until they tried to drag it.
 */
export const drag = { active: false };

/**
 * A slider, for anything worth scrubbing rather than typing.
 *
 * The value is committed on every movement of the thumb, not on release,
 * because the whole point of the bench is watching the change happen: drag the
 * push angle while the object is moving and its path bends as you go. That was
 * impossible while sliders only committed on release, and it is the difference
 * between an instrument and a form.
 *
 * The cost is that the shell must not rebuild the sidebar mid-drag — it would
 * replace the element being dragged and the drag would simply stop. Hence the
 * flag above: the shell repaints the drawing and the readouts every movement,
 * and rebuilds the controls once, on release.
 *
 * The value beside it is typed into as well as dragged. A slider is the right
 * control for finding out what a quantity does and the wrong one for setting it
 * to 9.81, and making the reader choose between the two would be a poor trade
 * when the same field can be both. Click the number, type, press Enter.
 */
export function sliderField(label, value, onChange, {
  min, max, step = 1, info, format = (v) => String(v), key = null, hint = null,
  unit = null,
} = {}) {
  const field = key || label;

  /*
   * One element that shows the formatted value and accepts a typed one.
   *
   * Formatted text — "0.40 m across", "45°" — cannot be typed into, so the
   * field swaps to the bare number the moment it takes focus and back to the
   * sentence when it loses it. Swapping the *element* instead would lose the
   * caret and the focus-restoring machinery that survives a re-render.
   */
  /*
   * Committing is wired to `change` as well as `blur`.
   *
   * `blur` alone is the obvious choice and it is not enough: a text field fires
   * `change` on Enter and on losing focus, and a browser window that does not
   * itself have focus never fires `blur` at all. Two events, one commit, and it
   * is idempotent — so nothing happens twice when both arrive.
   */
  const commit = (node) => {
    const typed = parseNumber(node.value);
    node.classList.remove('input--invalid');
    if (typed === null || !Number.isFinite(typed)) {
      // Nonsense is refused and the value put back, never turned into a NaN
      // that reaches the physics as a silent NaN everywhere.
      node.value = format(value);
      return;
    }
    // A value past the ends of the slider is clamped rather than rejected —
    // the thumb moving to its end says why more clearly than an error would.
    const clamped = Math.min(max, Math.max(min, typed));
    node.value = format(clamped);
    if (clamped !== value) onChange(clamped);
  };

  const reveal = (node) => {
    if (node.dataset.raw === '1') return;
    node.dataset.raw = '1';
    node.value = trim(value);
  };

  const readout = el('input', {
    type: 'text',
    class: 'value value--typed',
    value: format(value),
    inputmode: 'decimal',
    spellcheck: 'false',
    'data-field': `${field}:typed`,
    'aria-label': `${label}${unit ? ` in ${unit}` : ''} — type a value`,
    title: 'Click to type a value',
    on: {
      // Both, because a pointer press is the reliable signal that this is about
      // to be typed into and `focus` is the one that catches keyboard tabbing.
      focus: (event) => { reveal(event.target); event.target.select(); },
      pointerdown: (event) => reveal(event.target),
      keydown: (event) => {
        if (event.key === 'Enter') { event.preventDefault(); commit(event.target); event.target.blur(); }
        if (event.key === 'Escape') {
          event.preventDefault();
          event.target.value = format(value);
          event.target.blur();
        }
        // The arrow keys belong to the field being typed in, not to whatever
        // else on the page might be listening for them.
        event.stopPropagation();
      },
      change: (event) => commit(event.target),
      blur: (event) => commit(event.target),
      input: (event) => {
        const typed = parseNumber(event.target.value);
        event.target.classList.toggle('input--invalid', typed === null || !Number.isFinite(typed));
      },
    },
  });

  /*
   * The track does not snap; the handler rounds instead.
   *
   * A range input silently moves its own value onto the step grid. With a
   * slider reaching 110 MN the step is 1 MN, so a Falcon 9 set to 7,607,000 N
   * showed as 8,000,000 - and touching the control at all, without moving it,
   * committed that 8,000,000 and lost 393 kN. Any value set precisely
   * elsewhere, by typing or by loading an experiment, was one stray tap from
   * being rounded off.
   *
   * `step="any"` stops the element rewriting anything, so the thumb sits where
   * the value really is and a tap changes nothing. Dragging still lands on
   * tidy numbers, because the rounding now happens where it belongs: on the
   * way out, to the value the drag produced, rather than on the way in to the
   * value that was already there.
   */
  const snap = (raw) => {
    // A press that moved nothing must change nothing. Without this the value
    // is still rounded onto the grid the moment the control is touched, which
    // was the whole bug - only now with the thumb in the right place first.
    if (raw === value) return value;
    if (!(step > 0)) return raw;
    const onGrid = Math.round(raw / step) * step;
    // Guard the ends: rounding must never push the value outside the range.
    const held = Math.min(Math.max(onGrid, min), max);
    // Float error at these magnitudes shows up as 7999999.999999999.
    return Number(held.toPrecision(12));
  };

  const input = el('input', {
    type: 'range', min, max, step: 'any', value,
    'data-field': field,
    on: {
      input: (event) => {
        const next = snap(Number(event.target.value));
        readout.value = format(next);
        drag.active = true;
        try { onChange(next); } finally { drag.active = false; }
      },
      change: (event) => { drag.active = false; onChange(snap(Number(event.target.value))); },
    },
  });
  return el('div', { class: 'field' }, [
    el('div', { class: 'field__label' }, [
      label, info ? infoIcon(info) : null,
      el('span', { class: 'field__spacer' }), readout,
    ]),
    input,
    hint ? el('div', { class: 'field__hint', text: hint }) : null,
  ]);
}

/** A number as short a string as it can honestly be, for typing back into. */
const trim = (v) => {
  const rounded = Math.abs(v) >= 1000 ? v.toPrecision(6) : String(Number(v.toPrecision(8)));
  return rounded.includes('e') ? String(v) : rounded.replace(/\.?0+$/, (m) => (m.includes('.') ? '' : m));
};

export function toggleField(label, value, onChange, { info, key = null, hint = null } = {}) {
  const input = el('input', {
    type: 'checkbox',
    checked: value || null,
    'data-field': key || label,
    on: { change: (event) => onChange(event.target.checked) },
  });
  return el('div', { class: 'field' }, [
    el('label', { class: 'field--toggle' }, [
      input,
      el('span', { class: 'field__label field__label--inline' }, [label, info ? infoIcon(info) : null]),
    ]),
    hint ? el('div', { class: 'field__hint', text: hint }) : null,
  ]);
}

export function selectField(label, options, value, onChange, { info, hint, key = null } = {}) {
  const control = select(options, value, onChange);
  control.dataset.field = key || label;
  return field(label, control, { info, hint });
}

export function chipField(label, options, value, onChange, { info, hint } = {}) {
  return el('div', { class: 'field' }, [
    el('div', { class: 'field__label' }, [label, info ? infoIcon(info) : null]),
    chips(options, value, onChange),
    hint ? el('div', { class: 'field__hint', text: hint }) : null,
  ]);
}

/* -------------------------------------------------------------- readout -- */

/**
 * A headline number.
 *
 * `swatch` is what ties the tile to the arrow on the drawing. A velocity
 * reading with no colour beside it, next to five coloured arrows, leaves the
 * learner to guess which arrow it belongs to — and guessing is the one thing
 * this app is trying to replace.
 */
export function stat(label, value, { note = '', info = null, accent = false, swatch = null, sub = null } = {}) {
  return el('div', {
    class: `stat${accent ? ' stat--accent' : ''}${swatch ? ' stat--vector' : ''}`,
    style: swatch ? { '--swatch': `var(${swatch})` } : null,
  }, [
    el('div', { class: 'stat__label' }, [
      swatch ? el('span', { class: 'stat__swatch' }) : null,
      label,
      info ? infoIcon(info) : null,
    ]),
    el('div', { class: 'stat__value', text: value }),
    sub ? el('div', { class: 'stat__sub', text: sub }) : null,
    note ? el('div', { class: 'stat__note', text: note }) : null,
  ]);
}

/* -------------------------------------------------------------- banners -- */

/*
 * `danger` and `error` are the same level under two names, and both are here
 * deliberately.
 *
 * An unrecognised level used to fall back to `info` in silence, which meant
 * every `banner('danger', …)` in the app — the warnings that say the model has
 * run out and the number beside it should not be believed — was rendered as a
 * neutral grey note. A severity that quietly downgrades itself is worse than no
 * severity at all, so the alias exists and `bannerLevel` is exported for the
 * test that pins it.
 */
const BANNER_MARK = { error: '!', danger: '!', warn: '!', ok: '✓', info: 'i' };
const BANNER_CLASS = {
  error: 'banner-danger', danger: 'banner-danger',
  warn: 'banner-warn', ok: 'banner-ok', info: 'banner-info',
};

/** Every level a banner will honour. Anything else is a caller's typo. */
export const BANNER_LEVELS = Object.keys(BANNER_CLASS);

/**
 * Live warnings rather than validation on submit. An experiment being set up
 * is allowed to be odd for a moment; what it must never be is silently odd.
 */
/**
 * Which messages the reader has closed, for as long as the page is open.
 *
 * In memory rather than in storage, deliberately. Every banner here says
 * something that is true *right now*; closing one means "I have read this",
 * not "never tell me again". A reload is a fresh look at the bench, and a
 * warning that the model has run out should be there for it.
 */
const dismissed = new Set();

/**
 * What makes two banners the same banner.
 *
 * Not the text: half of these carry a live figure — "these two masses attract
 * with 5.46e-9 N" — and keying on the whole string would resurrect the banner
 * the instant a slider moved. Numbers are flattened out, so the key names the
 * *message* rather than what it currently reads.
 */
const bannerKey = (text) => String(text).replace(/\d[\d.,eE+\-]*/g, '#');

/**
 * A banner, with the close button every one of them carries.
 *
 * A message with no way to dismiss it is furniture: it sits above the drawing
 * for the rest of the session whether or not it has been read, and on a step
 * with two of them it is most of the screen. Closing one is the reader saying
 * they have taken it in.
 *
 * Returns `null` once closed, so a caller filters rather than tracking state.
 */
export function banner(level, text, { key = null, dismissible = true, open = false } = {}) {
  const id = key || bannerKey(text);
  if (dismissible && dismissed.has(id)) return null;

  /*
   * Collapsed to its first line, and opened by a click.
   *
   * These messages are written as a sentence that says the thing followed by
   * a paragraph explaining it, and on a step with two of them the paragraphs
   * were most of the screen above the drawing. The first line is the message;
   * the rest is there for the reader who wants it.
   *
   * A real button rather than a clickable span, so it is reachable by keyboard
   * without re-implementing what a button already does.
   */
  const body = el('button', {
    class: 'banner__text', type: 'button',
    /*
     * Collapsed by default, because most of these are commentary on a running
     * scene. A hint is the exception: it is the first thing to *do* on a step
     * and arrives before anything has happened, so it is worth its four lines
     * until the reader folds or closes it.
     */
    'aria-expanded': String(open),
    title: open ? 'Shorten this message' : 'Show the whole message',
    text,
    on: {
      click: (event) => {
        const b = event.currentTarget;
        const open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(open));
        b.title = open ? 'Shorten this message' : 'Show the whole message';
      },
    },
  });

  return el('div', {
    class: `banner ${BANNER_CLASS[level] || BANNER_CLASS.info}`,
    'data-key': id,
  }, [
    el('span', { class: 'banner__mark', text: BANNER_MARK[level] || 'i' }),
    body,
    dismissible ? el('button', {
      class: 'banner__close', type: 'button',
      'aria-label': 'Dismiss this message',
      title: 'Dismiss',
      on: {
        click: (event) => {
          dismissed.add(id);
          event.currentTarget.closest('.banner')?.remove();
        },
      },
    }, el('span', { 'aria-hidden': 'true', text: '×' })) : null,
  ]);
}

/**
 * Retire a banner the reader has effectively answered.
 *
 * A hint that is still on screen after its action has been done is clutter
 * that says the app is not watching, so the app closes it the way the reader
 * would have.
 */
export function dismissBanner(key) {
  if (dismissed.has(key)) return false;
  dismissed.add(key);
  for (const node of document.querySelectorAll('.banner')) {
    if (node.dataset.key === key) node.remove();
  }
  return true;
}

/**
 * Several messages at once, folded into one.
 *
 * One banner is a message; four stacked above the drawing are a wall, and on
 * step three — which raises two — they were already most of a phone screen.
 * Folded, the reader sees a single line saying how many there are and what the
 * worst of them is, and opens it when they want the rest.
 *
 * The summary re-tallies as rows are closed, because a count that still says
 * "3 messages" over two rows is worse than no count. One message is never
 * folded: there is nothing to summarise and a disclosure around it is a click
 * in the way.
 *
 * @param {Node[]} list  banners, already built; dismissed ones arrive as null
 */
export function renderNotices(list) {
  const rows = list.filter(Boolean);
  if (rows.length === 0) return null;
  if (rows.length === 1) return rows[0];

  // Worst first, so the summary describes the thing that matters most.
  const rank = (node) => {
    const cls = node.className;
    for (const [i, level] of ['danger', 'error', 'warn', 'ok', 'info'].entries()) {
      if (cls.includes(BANNER_CLASS[level])) return i;
    }
    return 9;
  };
  rows.sort((a, b) => rank(a) - rank(b));

  const summary = el('summary', { class: 'notices__summary' });
  const body = el('div', { class: 'notices__body' }, rows);
  const details = el('details', { class: 'notices' }, [summary, body]);

  const tally = () => {
    const left = body.querySelectorAll('.banner').length;
    if (left === 0) { details.remove(); return; }
    if (left === 1) {
      // Down to one: unwrap it, because a fold around a single message is a
      // click in the way of reading it.
      details.replaceWith(body.firstElementChild);
      return;
    }
    const worst = body.querySelector('.banner__text')?.textContent ?? '';
    // A span, so the CSS can clamp the message to one line while the count
    // and the chevron keep their room.
    summary.replaceChildren(
      el('span', { text: `${left} messages — ${worst.split('. ')[0]}` }),
    );
  };

  // A row closes by removing itself, so watch the body rather than wiring
  // every close button — which would also miss the ones the app closes.
  new MutationObserver(tally).observe(body, { childList: true });
  tally();
  return details;
}

/** Forget every dismissal — for a reset, which is a fresh start in every sense. */
export const clearDismissed = () => dismissed.clear();

export function bannerList(problems, { emptyText = null } = {}) {
  const order = { error: 0, danger: 0, warn: 1, ok: 2, info: 3 };
  const sorted = [...problems].sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9));
  if (!sorted.length && emptyText) return [banner('ok', emptyText)].filter(Boolean);
  return sorted.map((problem) => banner(problem.level, problem.text)).filter(Boolean);
}

/* --------------------------------------------------------------- tables -- */

export function table(columns, rows, { onRowClick = null, selectedIndex = -1, foot = null } = {}) {
  const head = el('tr', {}, columns.map((column) => el('th', {
    class: column.num ? 'num' : null, text: column.label,
  })));

  const body = rows.map((row, index) => el('tr', {
    class: onRowClick ? 'is-clickable' : null,
    'aria-selected': index === selectedIndex ? 'true' : null,
    on: onRowClick ? { click: () => onRowClick(row, index) } : undefined,
  }, columns.map((column) => el('td', {
    class: column.num ? 'num value' : null,
    text: String(row[column.key] ?? ''),
  }))));

  return el('div', { class: 'table-wrap' }, [
    el('table', { class: 'table' }, [
      el('thead', {}, head),
      el('tbody', {}, body),
      foot ? el('tfoot', {}, el('tr', {}, columns.map((column) => el('td', {
        class: column.num ? 'num value' : null,
        text: String(foot[column.key] ?? ''),
      })))) : null,
    ]),
  ]);
}

/* -------------------------------------------------------------- buttons -- */

export const buttonRow = (buttons) => el('div', { class: 'btn-row' }, buttons);

export function button(label, onClick, {
  primary = false, small = false, danger = false, title = null, pressed = null,
  key = null, disabled = false,
} = {}) {
  return el('button', {
    class: `btn${primary ? ' btn-primary' : ''}${small ? ' btn-sm' : ''}${danger ? ' btn-danger' : ''}`,
    type: 'button',
    title,
    text: label,
    disabled: disabled || null,
    'aria-pressed': pressed === null ? null : String(pressed),
    'data-field': key,
    on: { click: onClick },
  });
}

/** A row of things the drawing is showing, keyed by colour. */
export const legend = (items) => el('div', { class: 'legend' }, items.map((item) => el('div', { class: 'legend__item' }, [
  el('span', { class: 'legend__key', style: { background: `var(${item.token})` } }),
  el('span', { text: item.label }),
])));

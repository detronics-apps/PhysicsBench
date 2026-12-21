/** Small DOM helpers, so the UI modules read as structure rather than plumbing. */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Create an element.
 * @param {string} tag
 * @param {object} [attrs] properties: `class`, `text`, `html`, `on` (event map),
 *                         `dataset`, plus any attribute name
 * @param {Array<Node|string|null|undefined>} [children]
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  applyAttrs(node, attrs);
  append(node, children);
  return node;
}

/** Same as `el`, in the SVG namespace. */
export function svg(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  applyAttrs(node, attrs, true);
  append(node, children);
  return node;
}

function applyAttrs(node, attrs, isSvg = false) {
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;

    if (key === 'text') { node.textContent = value; continue; }
    /*
     * No markup from strings (skill r12, the security baseline).
     *
     * An `html` attribute meant any string handed to `el()` became live markup
     * — and some of those strings come from share links, saved files and typed
     * text. Nothing in this app used it; it is gone so nothing can start to.
     * Thrown rather than ignored, so a caller finds out in development.
     */
    if (key === 'html') {
      throw new Error('el(): the html attribute was removed (security baseline) - build elements, or use icon().');
    }
    /*
     * A `javascript:` or `vbscript:` address runs code when it is followed, so
     * a link built from data must never carry one. Dropped rather than thrown:
     * bad data must not stop the screen. Control characters and spaces are
     * ignored inside a scheme by browsers, so they are ignored here too.
     */
    if (URL_ATTRS.has(key) && RUNS_CODE.test(String(value).replace(/[\u0000- ]/g, ''))) continue;
    if (key === 'on') {
      for (const [type, fn] of Object.entries(value)) node.addEventListener(type, fn);
      continue;
    }
    if (key === 'dataset') {
      for (const [k, v] of Object.entries(value)) node.dataset[k] = v;
      continue;
    }
    if (key === 'style' && typeof value === 'object') {
      Object.assign(node.style, value);
      continue;
    }
    if (!isSvg && key === 'value') { node.value = value; continue; }
    node.setAttribute(key, value === true ? '' : value);
  }
  // A new tab never gets a handle back to this page, and the site it opens is
  // not told where the click came from.
  if (attrs.target === '_blank' && !attrs.rel) node.setAttribute('rel', 'noopener noreferrer');
}

// Attributes a browser follows as an address.
const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href']);
const RUNS_CODE = /^(?:javascript|vbscript):/i;

/**
 * A line icon from SVG path data, in the current text colour.
 *
 * The way to put a drawing in the page now that markup cannot be passed in as
 * a string.
 */
export function icon(paths, { size = 18, label = '', strokeWidth = 1.8 } = {}) {
  return svg('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
    'stroke-width': strokeWidth, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }),
  }, [].concat(paths).map((d) => svg('path', { d })));
}

export function append(parent, children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    parent.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return parent;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export const $ = (selector, root = document) => root.querySelector(selector);

/*
 * Info tooltips.
 *
 * The bubble cannot live inside the icon: the sidebar is a scroll container,
 * and anything overflowing it gets clipped no matter how high its z-index is.
 * Instead one shared bubble sits on <body> and is positioned in viewport
 * coordinates, which no ancestor can clip.
 */

let bubble = null;
let bubbleAnchor = null;

function ensureBubble() {
  if (!bubble) {
    bubble = el('div', { class: 'info__bubble', role: 'tooltip' });
    document.body.appendChild(bubble);
    // A tooltip pinned to viewport coordinates goes stale the moment anything
    // moves, so retire it rather than let it drift away from its icon.
    for (const event of ['scroll', 'resize']) {
      window.addEventListener(event, hideTooltip, true);
    }
  }
  return bubble;
}

export function hideTooltip() {
  if (bubble) bubble.style.display = 'none';
  bubbleAnchor = null;
}

function showTooltip(anchor, text) {
  const node = ensureBubble();
  bubbleAnchor = anchor;
  node.textContent = text;
  node.style.display = 'block';
  node.style.left = '0px';
  node.style.top = '0px';

  const a = anchor.getBoundingClientRect();
  const b = node.getBoundingClientRect();
  const margin = 8;

  // Centre on the icon, then pull back inside the viewport at either edge.
  const left = Math.min(
    Math.max(margin, a.left + a.width / 2 - b.width / 2),
    window.innerWidth - b.width - margin,
  );
  // Above by preference; below when there is no room up there.
  const above = a.top - b.height - margin;
  const top = above >= margin ? above : a.bottom + margin;

  node.style.left = `${left}px`;
  node.style.top = `${top}px`;
}

/** An inline info icon whose tooltip appears on hover and on keyboard focus. */
/**
 * A gear, drawn rather than fetched.
 *
 * There is no icon font here and there is not going to be one - the whole app
 * is meant to run from a folder with nothing to install - so the one glyph
 * that needs to look like a control is eight teeth and two circles of SVG.
 * Sized in `em` so it rides whatever text it sits beside.
 */
export function gearIcon() {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'gear');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const teeth = document.createElementNS(NS, 'path');
  // Eight teeth on a 24-square, drawn as one star-shaped outline.
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const a0 = (i * Math.PI) / 4;
    const a1 = a0 + Math.PI / 8;
    const a2 = a0 + Math.PI / 4;
    pts.push([12 + 10 * Math.cos(a0), 12 + 10 * Math.sin(a0)]);
    pts.push([12 + 10 * Math.cos(a1), 12 + 10 * Math.sin(a1)]);
    pts.push([12 + 7 * Math.cos(a1), 12 + 7 * Math.sin(a1)]);
    pts.push([12 + 7 * Math.cos(a2), 12 + 7 * Math.sin(a2)]);
  }
  teeth.setAttribute('d', 'M ' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ') + ' Z');
  teeth.setAttribute('fill', 'currentColor');
  const hole = document.createElementNS(NS, 'circle');
  hole.setAttribute('cx', '12');
  hole.setAttribute('cy', '12');
  hole.setAttribute('r', '3.6');
  hole.setAttribute('fill', 'var(--surface-2, #fff)');
  svg.appendChild(teeth);
  svg.appendChild(hole);
  return svg;
}

export function infoIcon(text) {
  const icon = el('button', {
    class: 'info',
    type: 'button',
    'aria-label': text,
    tabindex: '0',
    text: 'i',
    on: {
      mouseenter: () => showTooltip(icon, text),
      mouseleave: () => hideTooltip(),
      focus: () => showTooltip(icon, text),
      blur: () => hideTooltip(),
      click: (e) => {
        // On touch there is no hover, so a tap toggles it.
        e.preventDefault();
        if (bubbleAnchor === icon) hideTooltip();
        else showTooltip(icon, text);
      },
    },
  });
  return icon;
}

/*
 * Whether the explanatory lines under controls are drawn at all.
 *
 * At Simple they are not. A newcomer meeting the app needs the control and
 * its name; a paragraph under every one of a dozen fields is what makes a
 * panel look like a manual, and it is the first thing that stops being read.
 * The same sentences are still there at Advanced, where somebody is asking
 * *why* rather than *what*.
 *
 * A flag rather than a parameter threaded through thirty call sites, and it
 * lives here rather than in widgets.js because `field` is the one place every
 * labelled control is built.
 */
let hintsShown = true;
export const showHints = (on) => { hintsShown = !!on; };

/** A line of explanation under a control, or nothing when hints are off. */
export const hint = (text) => (hintsShown && text
  ? el('div', { class: 'field__hint', text })
  : null);

/** A labelled form field, optionally with an info icon and a hint line. */
export function field(label, control, { info, hint: hintText } = {}) {
  const id = control.id || `f-${Math.random().toString(36).slice(2, 9)}`;
  control.id = id;
  return el('div', { class: 'field' }, [
    el('label', { class: 'field__label', for: id }, [label, info ? infoIcon(info) : null]),
    control,
    hint(hintText),
  ]);
}

/** A <select> bound to a change handler. */
export function select(options, value, onChange, attrs = {}) {
  const node = el('select', { class: 'select', ...attrs, on: { change: (e) => onChange(e.target.value) } });
  for (const opt of options) {
    node.appendChild(el('option', {
      value: String(opt.value),
      text: opt.label,
      selected: String(opt.value) === String(value),
    }));
  }
  node.value = String(value);
  return node;
}

/** A row of mutually exclusive chips. */
export function chips(options, value, onChange) {
  return el('div', { class: 'chipset' }, options.map((opt) => el('button', {
    class: 'chip',
    type: 'button',
    'aria-pressed': String(String(opt.value) === String(value)),
    text: opt.label,
    title: opt.title || null,
    on: { click: () => onChange(opt.value) },
  })));
}

/** A short-lived confirmation message. */
export function toast(message) {
  const existing = $('.toast');
  if (existing) existing.remove();
  const node = el('div', { class: 'toast', role: 'status', text: message });
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 2600);
}

/** Trigger a download of `blob` without ever leaving the page. */
export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

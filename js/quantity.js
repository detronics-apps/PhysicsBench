/**
 * Numbers as people type them, and masses in a unit people can read.
 *
 * Pure: the mass box in js/ui/widgets.js is built on this, and the rules are
 * tested here rather than by clicking.
 */

import { parseEng } from './units.js';

const SUPERSCRIPT = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/**
 * The forms the shared engineering parser does not read, as a plain number.
 *
 * The app shows very large values as "1.00 × 10⁷", so a box has to be able to
 * read back what it displays, or editing it turns it red. Also "1e7", and
 * thousands separators — "1,000,000" is how most people write a million.
 * Anything else is left to `parseEng` (1500, 1.5k, 2M): returns null.
 */
export function plainNumber(text) {
  let t = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  const power = t.match(/^(\d*\.?\d+)\s*[×xX*]\s*10\s*(?:\^\s*([-−]?\d+)|([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))$/);
  if (power) {
    const exp = power[2] ? power[2].replace('−', '-') : [...power[3]].map((c) => SUPERSCRIPT[c]).join('');
    return Number(power[1]) * 10 ** Number(exp);
  }
  if (/^(\d*\.?\d+)e[+-]?\d+$/i.test(t) || /^\d*\.?\d+$/.test(t)) return Number(t);
  return null;
}

/** A number in any of the forms above or `parseEng`'s, or null. */
export function readNumber(text) {
  const plain = plainNumber(text);
  if (plain !== null) return Number.isFinite(plain) ? plain : null;
  return parseEng(String(text ?? '').trim());
}

/**
 * The units a mass box offers, smallest first, as kilograms each.
 *
 * Tonnes and then words rather than kt, Mt, Gt: "35 million t" needs no
 * explaining to anyone, and "35 Mt" does to most people.
 */
export const MASS_UNITS = [
  { id: 'g', label: 'g', kg: 1e-3 },
  { id: 'kg', label: 'kg', kg: 1 },
  { id: 't', label: 't', kg: 1e3 },
  { id: 'kt', label: 'thousand t', kg: 1e6 },
  { id: 'Mt', label: 'million t', kg: 1e9 },
  { id: 'Gt', label: 'billion t', kg: 1e12 },
  { id: 'Tt', label: 'trillion t', kg: 1e15 },
];
const unitById = (id) => MASS_UNITS.find((u) => u.id === id) || MASS_UNITS[1];

/**
 * The unit a mass reads best in: grams below a kilogram, then up a step when
 * the number would reach ten thousand (a thousand, once the unit is a word).
 * So 1,000,000 kg shows as "1,000 t", 10,000,000 kg as "10 thousand t" and
 * 3,000,000,000 kg as "3 million t".
 */
export function pickMassUnit(kg) {
  const x = Math.abs(kg);
  if (x > 0 && x < 1) return 'g';
  let i = 1;
  // Up at ten thousand while the units are kg and t, so a million kilograms
  // is "1,000 t"; at a thousand once they are words, so it is "3 million t"
  // and never "3,000 thousand t".
  while (i < MASS_UNITS.length - 1 && x / MASS_UNITS[i].kg >= (i >= 3 ? 1e3 : 1e4)) i += 1;
  return MASS_UNITS[i].id;
}

/** A mass in a given unit, as text the box can read back. */
export function showMass(kg, unitId) {
  const n = kg / unitById(unitId).kg;
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) >= 1e4) return n.toExponential(3).replace(/\.?0+e/, 'e').replace('e+', 'e');
  const rounded = Number(n.toPrecision(4));
  return rounded >= 1000 ? rounded.toLocaleString('en-GB') : String(rounded);
}

const UNIT_WORDS = [
  [/^(g|grams?)$/i, 'g'],
  [/^(kg|kilos?|kilograms?)$/i, 'kg'],
  [/^(t|tonnes?|tons?)$/i, 't'],
  [/^(kt|thousand( t| tonnes?| tons?)?)$/i, 'kt'],
  [/^(Mt|million( t| tonnes?| tons?)?)$/, 'Mt'],
  [/^(million( t| tonnes?| tons?)?)$/i, 'Mt'],
  [/^(Gt|billion( t| tonnes?| tons?)?)$/i, 'Gt'],
  [/^(Tt|trillion( t| tonnes?| tons?)?)$/i, 'Tt'],
];

/**
 * A typed mass, in kilograms.
 *
 * The number is in the unit the box is showing, unless a unit is typed with
 * it: "100" in a tonnes box is 100 t, "100 kg" is 100 kg wherever it is
 * typed, "3 million t" is three million tonnes.
 */
export function parseMass(text, unitId = 'kg') {
  const t = String(text ?? '').trim();
  const m = t.match(/^(.*?\d[\d.,]*(?:\s*[×xX*]\s*10\s*(?:\^\s*[-−]?\d+|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)|e[+-]?\d+)?[kM]?)\s*([A-Za-z][A-Za-z ]*)?$/);
  if (!m) return null;
  const words = (m[2] || '').trim();
  let unit = unitId;
  if (words) {
    const hit = UNIT_WORDS.find(([re]) => re.test(words));
    if (!hit) return null;
    unit = hit[1];
  }
  const n = readNumber(m[1]);
  return n === null ? null : n * unitById(unit).kg;
}

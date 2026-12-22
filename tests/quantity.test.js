import test from 'node:test';
import assert from 'node:assert/strict';
import { plainNumber, readNumber, pickMassUnit, showMass, parseMass } from '../js/quantity.js';

const close = (a, b) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9, `${a} !≈ ${b}`);

test('a box reads back what the app displays', () => {
  close(readNumber('1.00 × 10⁷'), 1e7);
  close(readNumber('2.5 × 10⁻³'), 2.5e-3);
  close(readNumber('3x10^6'), 3e6);
  close(readNumber('1e6'), 1e6);
  close(readNumber('1,000,000'), 1e6);
  close(readNumber('1.5k'), 1500);
  close(readNumber('2M'), 2e6);
  assert.equal(readNumber('lots'), null);
  assert.equal(plainNumber('1.5k'), null, 'left to the engineering parser');
});

test('a mass is shown in the unit it reads best in', () => {
  assert.equal(pickMassUnit(1.31), 'kg');
  assert.equal(pickMassUnit(0.5), 'g');
  assert.equal(pickMassUnit(9999), 'kg');
  assert.equal(pickMassUnit(1e6), 't');
  assert.equal(pickMassUnit(1e7), 'kt');
  assert.equal(pickMassUnit(3e9), 'Mt', 'not 3,000 thousand t');
  assert.equal(pickMassUnit(5.97e24), 'Tt');
  assert.equal(showMass(1e6, 't'), '1,000');
  assert.equal(showMass(1.30899, 'kg'), '1.309');
  assert.equal(showMass(5.97e24, 'Tt'), '5.97e9');
});

test('what is typed is in the unit shown, unless a unit is typed with it', () => {
  close(parseMass('100', 't'), 1e5);
  close(parseMass('100', 'kg'), 100);
  close(parseMass('100 kg', 't'), 100);
  close(parseMass('0.1', 't'), 100);
  close(parseMass('3 million t', 'kg'), 3e9);
  close(parseMass('3 Mt', 'kg'), 3e9);
  close(parseMass('5 kg', 't'), 5);
  close(parseMass('250 g', 'kg'), 0.25);
  close(parseMass('1,000,000', 'kg'), 1e6);
  close(parseMass('1e9 kg', 't'), 1e9);
  close(parseMass('5.97e9', 'Tt'), 5.97e24);
  close(parseMass(showMass(1e7, 'kt'), 'kt'), 1e7);
  assert.equal(parseMass('100 parsecs', 'kg'), null);
});

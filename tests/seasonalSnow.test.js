import test from 'node:test';
import assert from 'node:assert/strict';
import { createSnowflakes } from '../src/lib/seasonalSnow.js';

test('creates 28 snowflakes by default', () => {
  assert.equal(createSnowflakes().length, 28);
});

test('supports a custom flake count, including zero', () => {
  assert.equal(createSnowflakes(4).length, 4);
  assert.deepEqual(createSnowflakes(0), []);
});

test('keeps positions and animation values inside their intended ranges', () => {
  const flakes = createSnowflakes(28);
  for (const flake of flakes) {
    assert.match(flake.left, /^(0|[1-9]\d?)%$/);
    assert.ok(Number.parseInt(flake.animationDelay, 10) <= 0);
    assert.ok(Number.parseInt(flake.animationDelay, 10) >= -8);
    assert.ok(Number.parseInt(flake.animationDuration, 10) >= 7);
    assert.ok(Number.parseInt(flake.animationDuration, 10) <= 12);
    assert.ok(flake.opacity >= 0.35 && flake.opacity <= 0.83);
  }
});

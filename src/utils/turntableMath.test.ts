import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceMomentum,
  angleToFrameBlend,
  getTurntableViewLabel,
  normalizeAngle,
  stepTurntableAngle,
} from './turntableMath';

test('normalizeAngle wraps negative and overflow angles cleanly into [0, 360)', () => {
  assert.equal(normalizeAngle(0), 0);
  assert.equal(normalizeAngle(360), 0);
  assert.equal(normalizeAngle(-45), 315);
  assert.equal(normalizeAngle(765), 45);
});

test('angleToFrameBlend maps 8-frame turntable angles smoothly across 360 degrees', () => {
  const front = angleToFrameBlend(0, 8);
  assert.equal(front.primaryIndex, 0);
  assert.equal(front.secondaryIndex, 1);
  assert.equal(front.blendRatio, 0);

  const halfStep = angleToFrameBlend(22.5, 8);
  assert.equal(halfStep.primaryIndex, 0);
  assert.equal(halfStep.secondaryIndex, 1);
  assert.equal(halfStep.blendRatio, 0.5);

  const rear = angleToFrameBlend(180, 8);
  assert.equal(rear.primaryIndex, 4);
  assert.equal(rear.blendRatio, 0);

  const wrap = angleToFrameBlend(345, 8);
  assert.equal(wrap.primaryIndex, 7);
  assert.equal(wrap.secondaryIndex, 0);
  assert.ok(wrap.blendRatio > 0.5);
});

test('stepTurntableAngle and advanceMomentum update angle and decay velocity to rest', () => {
  assert.equal(stepTurntableAngle(315, 45), 0);
  assert.equal(stepTurntableAngle(0, -45), 315);

  const step1 = advanceMomentum(10, 180, 0.05, 5);
  assert.ok(step1.angleDeg > 10);
  assert.ok(step1.velocityDegPerSec < 180);

  const stopped = advanceMomentum(90, 0.5, 0.05, 5);
  assert.equal(stopped.velocityDegPerSec, 0);
});

test('getTurntableViewLabel returns accurate directional names', () => {
  assert.equal(getTurntableViewLabel(0), 'Front');
  assert.equal(getTurntableViewLabel(90), 'Right Side');
  assert.equal(getTurntableViewLabel(180), 'Rear');
  assert.equal(getTurntableViewLabel(270), 'Left Side');
  assert.equal(getTurntableViewLabel(315), 'Front-Left');
});

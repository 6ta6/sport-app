import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { builderGoal } from '../../lib/workout-builder.ts';
import { completeSet, decodeWorkout, encodeWorkout, newWorkoutSession } from '../../lib/workout-session.ts';

const workout = {
  title: 'Saved workout',
  exercises: [
    { exerciseId: 'ex-001', sets: 2, reps: 8 },
    { exerciseId: 'ex-002', sets: 3, reps: 10 },
  ],
};

test('restores legacy exercise and set and round-trips the versioned session', () => {
  const progress = { currentIndex: 1, currentSet: 2 };
  const restored = decodeWorkout(JSON.stringify(workout), JSON.stringify(progress));
  assert.deepEqual(restored, { workout, progress });
  assert.deepEqual(decodeWorkout(encodeWorkout(restored), '{"currentIndex":0,"currentSet":1}'), restored);
});

test('rejects malformed or empty workouts and non-positive or fractional doses', () => {
  assert.equal(decodeWorkout('{', null), null);
  assert.equal(decodeWorkout(JSON.stringify({ ...workout, exercises: [] }), null), null);
  for (const exercise of [
    { exerciseId: '', sets: 2, reps: 1 },
    { exerciseId: 'ex-001', sets: 0, reps: 1 },
    { exerciseId: 'ex-001', sets: 2, reps: 1.5 },
  ]) {
    assert.equal(decodeWorkout(JSON.stringify({ ...workout, exercises: [exercise] }), null), null);
  }
});

test('recovers independently from invalid exercise indexes and set numbers', () => {
  const active = JSON.stringify(workout);
  for (const currentIndex of [-1, 0.5, 2]) {
    assert.deepEqual(decodeWorkout(active, JSON.stringify({ currentIndex, currentSet: 2 })), newWorkoutSession(workout));
  }
  for (const currentSet of [0, 1.5, 4]) {
    assert.deepEqual(decodeWorkout(active, JSON.stringify({ currentIndex: 1, currentSet }))?.progress, {
      currentIndex: 1, currentSet: 1,
    });
  }
});

test('advances sets, moves to the next exercise, and ends after the final set', () => {
  const secondSet = completeSet(newWorkoutSession(workout));
  assert.deepEqual(secondSet?.progress, { currentIndex: 0, currentSet: 2 });
  assert.deepEqual(completeSet(secondSet)?.progress, { currentIndex: 1, currentSet: 1 });
  assert.equal(completeSet({ workout, progress: { currentIndex: 1, currentSet: 3 } }), null);
});

test('caps builder goals at the available exercises and the existing upper limit', () => {
  assert.equal(builderGoal(3, 4), 3);
  assert.equal(builderGoal(20, 11), 10);
  assert.equal(builderGoal(0, 1), 0);
  assert.equal(builderGoal(3, -1), 0);
  assert.equal(builderGoal(3, 2), 2);
});

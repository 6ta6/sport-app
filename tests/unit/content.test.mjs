import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TRANSLATIONS } from '../../lib/translations.ts';
import { youtubeVideoId, youtubeWatchUrl } from '../../lib/youtube.ts';

const catalog = (name) => JSON.parse(readFileSync(new URL('../../data/' + name + '.json', import.meta.url), 'utf8'));

test('keeps RU and EN translations, catalog identities, and workout links aligned', () => {
  assert.deepEqual(Object.keys(TRANSLATIONS.ru).sort(), Object.keys(TRANSLATIONS.en).sort());
  assert(Object.values(TRANSLATIONS).every(locale => Object.values(locale).every(text => text.trim())));
  const referenceExercises = new Map(catalog('exercises').map(row => [row.id, row]));
  const referenceWorkouts = new Map(catalog('workouts').map(row => [row.id, row]));
  for (const suffix of ['', '.en']) {
    const exercises = catalog('exercises' + suffix);
    const workouts = catalog('workouts' + suffix);
    const exerciseIds = new Set(exercises.map(row => row.id));
    const workoutIds = new Set(workouts.map(row => row.id));
    assert.equal(exerciseIds.size, exercises.length);
    assert.equal(workoutIds.size, workouts.length);
    assert.deepEqual(exerciseIds, new Set(referenceExercises.keys()));
    assert.deepEqual(workoutIds, new Set(referenceWorkouts.keys()));
    for (const exercise of exercises) {
      const source = referenceExercises.get(exercise.id);
      assert.equal(exercise.muscleGroup, source.muscleGroup);
      assert.equal(exercise.defaultSets, source.defaultSets);
      assert.equal(exercise.defaultReps, source.defaultReps);
      assert(youtubeVideoId(exercise.videoUrl), exercise.id);
    }
    for (const workout of workouts) {
      assert.deepEqual(workout.categories, referenceWorkouts.get(workout.id).categories);
      assert.deepEqual(workout.exercises, referenceWorkouts.get(workout.id).exercises);
      assert(workout.exercises.every(row => exerciseIds.has(row.exerciseId)), workout.id);
      assert(youtubeVideoId(workout.videoUrl), workout.id);
    }
  }
});

test('accepts standard YouTube URLs and rejects malformed or unrelated URLs', () => {
  const id = 'M7lc1UVf-VE';
  assert.equal(youtubeVideoId('https://youtu.be/' + id + '?si=test'), id);
  assert.equal(youtubeVideoId('https://www.youtube.com/watch?x=1&v=' + id), id);
  assert.equal(youtubeVideoId('https://www.youtube-nocookie.com/embed/' + id), id);
  assert.equal(youtubeWatchUrl(id), 'https://www.youtube.com/watch?v=' + id);
  for (const url of [
    'https://youtube.com.example.org/watch?v=' + id,
    'https://youtube.com@example.org/watch?v=' + id,
    'http://youtu.be/' + id,
    'https://youtu.be/invalid',
    'https://www.youtube.com/watch?v=' + id + '%0A',
    'javascript:alert(1)',
  ]) {
    assert.equal(youtubeVideoId(url), null);
  }
});

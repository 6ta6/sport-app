import type { WorkoutExercise } from '@/types';

export type ActiveWorkout = {
  title: string;
  exercises: WorkoutExercise[];
  workoutId?: string;
  custom?: true;
};

export type WorkoutSession = {
  workout: ActiveWorkout;
  progress: { currentIndex: number; currentSet: number };
};

function parse(value: string | null): unknown {
  if (value === null) return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isWorkoutExercise(value: unknown): value is WorkoutExercise {
  return isRecord(value) && typeof value.exerciseId === 'string' && value.exerciseId.trim() !== ''
    && isPositiveInteger(value.sets) && isPositiveInteger(value.reps);
}

export function newWorkoutSession(workout: ActiveWorkout): WorkoutSession {
  return { workout, progress: { currentIndex: 0, currentSet: 1 } };
}

export function decodeWorkout(active: string | null, legacyProgress: string | null): WorkoutSession | null {
  const savedWorkout = parse(active);
  if (!isRecord(savedWorkout) || typeof savedWorkout.title !== 'string'
    || !Array.isArray(savedWorkout.exercises) || savedWorkout.exercises.length === 0
    || !savedWorkout.exercises.every(isWorkoutExercise)) {
    return null;
  }

  const workout: ActiveWorkout = {
    title: savedWorkout.title,
    exercises: savedWorkout.exercises,
    ...(typeof savedWorkout.workoutId === 'string' ? { workoutId: savedWorkout.workoutId } : {}),
    ...(savedWorkout.custom === true ? { custom: true } : {}),
  };
  const progress = savedWorkout.version === 1 ? savedWorkout.progress
    : savedWorkout.version === undefined ? parse(legacyProgress) : null;
  if (!isRecord(progress) || typeof progress.currentIndex !== 'number'
    || !Number.isSafeInteger(progress.currentIndex) || progress.currentIndex < 0
    || progress.currentIndex >= workout.exercises.length) {
    return newWorkoutSession(workout);
  }

  const exercise = workout.exercises[progress.currentIndex];
  const currentSet = isPositiveInteger(progress.currentSet) && progress.currentSet <= exercise.sets
    ? progress.currentSet : 1;
  return { workout, progress: { currentIndex: progress.currentIndex, currentSet } };
}

export function encodeWorkout({ workout, progress }: WorkoutSession): string {
  return JSON.stringify({ ...workout, version: 1, progress });
}

export function completeSet({ workout, progress }: WorkoutSession): WorkoutSession | null {
  const { currentIndex, currentSet } = progress;
  if (currentSet < workout.exercises[currentIndex].sets) {
    return { workout, progress: { currentIndex, currentSet: currentSet + 1 } };
  }
  if (currentIndex + 1 < workout.exercises.length) {
    return { workout, progress: { currentIndex: currentIndex + 1, currentSet: 1 } };
  }
  return null;
}

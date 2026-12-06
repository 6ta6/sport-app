'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { decodeWorkout, encodeWorkout } from './workout-session';
import type { WorkoutSession } from './workout-session';

const WORKOUT_KEY = 'activeWorkout';
const LEGACY_PROGRESS_KEY = 'activeWorkoutProgress';
const workoutChanged = 'sport-app:workout-changed';
let memorySnapshot: string | undefined;

function subscribe(callback: () => void) {
  window.addEventListener(workoutChanged, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(workoutChanged, callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot() {
  if (memorySnapshot !== undefined) return memorySnapshot;
  try {
    return JSON.stringify([localStorage.getItem(WORKOUT_KEY), localStorage.getItem(LEGACY_PROGRESS_KEY)]);
  } catch {
    return null;
  }
}

export function saveWorkout(session: WorkoutSession | null) {
  const active = session ? encodeWorkout(session) : null;
  try {
    if (active === null) {
      localStorage.removeItem(WORKOUT_KEY);
    } else {
      localStorage.setItem(WORKOUT_KEY, active);
    }
    memorySnapshot = undefined;
  } catch {
    memorySnapshot = JSON.stringify([active, null]);
    window.dispatchEvent(new Event(workoutChanged));
    return;
  }
  try {
    localStorage.removeItem(LEGACY_PROGRESS_KEY);
  } catch {
    // The versioned value never reads the legacy progress key.
  }
  window.dispatchEvent(new Event(workoutChanged));
}

export function useWorkoutSession() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => undefined);
  return useMemo(() => {
    if (snapshot === undefined) return undefined;
    if (snapshot === null) return null;
    const [active, legacy] = JSON.parse(snapshot) as [string | null, string | null];
    return decodeWorkout(active, legacy);
  }, [snapshot]);
}

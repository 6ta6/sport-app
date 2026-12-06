'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises, getWorkouts } from '@/lib/data';
import { completeSet } from '@/lib/workout-session';
import type { ActiveWorkout } from '@/lib/workout-session';
import { saveWorkout, useWorkoutSession } from '@/lib/workout-storage';

export default function TrainingPage() {
  const { language, t } = useLanguage();
  const session = useWorkoutSession();
  const [finished, setFinished] = useState<ActiveWorkout | null>(null);

  function handleCompleteSet() {
    if (!session) return;
    const next = completeSet(session);
    saveWorkout(next);
    if (!next) setFinished(session.workout);
  }

  if (session === undefined) {
    return <main className="min-h-screen bg-gray-900" />;
  }

  function workoutTitle(workout: ActiveWorkout) {
    if (workout.custom) return t('builder.workoutTitle');
    return getWorkouts(language).find(({ id }) => id === workout.workoutId)?.title ?? workout.title;
  }

  if (finished && !session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 px-4 text-center">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          {t('training.finished')} 🎉
        </h1>
        <p className="mt-3 text-gray-400">
          «{workoutTitle(finished)}»: {t('training.finishedStats')} — {finished.exercises.length}.{' '}
          {t('training.finishedCongrats')}
        </p>
        <Link
          href="/"
          className="mt-8 rounded-full bg-orange-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-600"
        >
          {t('training.backHome')}
        </Link>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 px-4 text-center">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t('training.noActive')}</h1>
        <p className="mt-3 max-w-sm text-gray-400">{t('training.noActiveHint')}</p>
        <Link
          href="/builder"
          className="mt-8 rounded-full bg-orange-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-600"
        >
          {t('training.backToBuilder')}
        </Link>
      </main>
    );
  }

  const { workout, progress: { currentIndex, currentSet } } = session;
  const current = workout.exercises[currentIndex];
  const exerciseInfo = getExercises(language).find(({ id }) => id === current.exerciseId);

  const totalSets = workout.exercises.reduce((sum, item) => sum + item.sets, 0);

  const doneSets =
    workout.exercises.slice(0, currentIndex).reduce((sum, item) => sum + item.sets, 0) +
    (currentSet - 1);

  const progressPercent = totalSets > 0 ? (doneSets / totalSets) * 100 : 0;

  return (
    <>
      <div className="fixed inset-x-0 z-40 h-1.5 bg-gray-800" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
        <div
          className="h-full bg-orange-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 px-4 py-10 text-center">
        {exerciseInfo && (
          <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-medium text-orange-400">
            {t(`muscles.${exerciseInfo.muscleGroup}`)}
          </span>
        )}

        <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
          {exerciseInfo ? exerciseInfo.name : t('training.unknownExercise')}
        </h1>

        <p className="mt-4 text-lg text-gray-400">
          {t('training.task')}: {current.sets} × {current.reps}
        </p>

        <div className="mt-8 space-y-1 text-sm text-gray-500">
          <p>
            {t('training.exerciseLabel')} {currentIndex + 1} {t('training.of')}{' '}
            {workout.exercises.length}
          </p>
          <p>
            {t('training.setLabel')} {currentSet} {t('training.of')} {current.sets}
          </p>
        </div>

        {exerciseInfo && (
          <Link
            href={`/exercises/${current.exerciseId}`}
            className="mt-6 rounded-full bg-gray-700 px-5 py-2.5 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-600"
          >
            {t('training.reviewExercise')}
          </Link>
        )}

        <button
          onClick={handleCompleteSet}
          className="mt-8 w-full max-w-sm rounded-2xl bg-orange-500 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-orange-600"
        >
          {t('training.completeSet')}
        </button>
      </main>
    </>
  );
}

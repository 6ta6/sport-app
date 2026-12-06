'use client';

import Link from 'next/link';
import type { Equipment } from '@/types';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';
import BackButton from '@/components/BackButton';
import YouTubeVideo from '@/components/YouTubeVideo';

const EQUIPMENT_KEYS: Record<Equipment, string> = {
  none: 'equipment.none',
  dumbbells: 'equipment.dumbbells',
  barbell: 'equipment.barbell',
  kettlebell: 'equipment.kettlebell',
  'pull-up-bar': 'equipment.pullUpBar',
  bench: 'equipment.bench',
};

type Props = {
  id: string;
};

export default function ExerciseDetails({ id }: Props) {
  const { language, t } = useLanguage();
  const exercises = getExercises(language);
  const exercise = exercises.find((ex) => ex.id === id) ?? null;

  if (!exercise) {
    return (
      <main className="min-h-screen bg-gray-900 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <Link href="/exercises" className="text-sm text-orange-400 transition-colors hover:text-orange-300">
            ← {t('back')}
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-white">
            {t('exercise.notFound')}
          </h1>
          <p className="mt-2 text-gray-400">
            {t('exercise.notFoundDesc')}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-900 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <BackButton />

        <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
          {exercise.name}
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-medium text-orange-400">
            {t(`muscles.${exercise.muscleGroup}`)}
          </span>

          {exercise.secondaryMuscles?.map((muscle) => (
            <span
              key={muscle}
              className="rounded-full bg-pink-500/20 px-3 py-1 text-xs font-medium text-pink-400"
            >
              {t(`muscles.${muscle}`)}
            </span>
          ))}

          <span className="rounded-full bg-gray-700 px-3 py-1 text-xs font-medium text-gray-300">
            {t(EQUIPMENT_KEYS[exercise.equipment])}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              exercise.difficulty === 'easy'
                ? 'bg-green-500/20 text-green-400'
                : exercise.difficulty === 'medium'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {t(`difficulty.${exercise.difficulty}`)}
          </span>
        </div>

        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-gray-300">
          {exercise.description}
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-white">{t('exercise.video')}</h2>

          {exercise.videoUrl ? (
            <YouTubeVideo url={exercise.videoUrl} title={exercise.name} />
          ) : (
            <p className="mt-4 rounded-xl border border-gray-700 bg-gray-800 p-6 text-sm text-gray-500">
              {t('exercise.noVideo')}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

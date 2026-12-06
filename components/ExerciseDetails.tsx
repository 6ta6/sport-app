'use client';

import Link from 'next/link';
import BackButton from '@/components/BackButton';
import YouTubeVideo from '@/components/YouTubeVideo';
import ExerciseTags from '@/components/ui/ExerciseTags';
import FitnessIcon from '@/components/ui/FitnessIcon';
import FitnessScreen, { FitnessPageTitle } from '@/components/ui/FitnessScreen';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';

export default function ExerciseDetails({ id }: { id: string }) {
  const { language, t } = useLanguage();
  const exercise = getExercises(language).find((item) => item.id === id);

  if (!exercise) {
    return (
      <FitnessScreen>
        <Link href="/exercises" className="fitness-back"><FitnessIcon name="back" />{t('back')}</Link>
        <FitnessPageTitle title={t('exercise.notFound')} description={t('exercise.notFoundDesc')} />
      </FitnessScreen>
    );
  }

  return (
    <FitnessScreen>
      <div className="fitness-detail-heading">
        <BackButton />
        <FitnessPageTitle title={exercise.name} />
        <ExerciseTags exercise={exercise} t={t} />
      </div>

      <section className="fitness-panel fitness-instructions" aria-labelledby="exercise-instructions">
        <h2 id="exercise-instructions" className="fitness-section-title">{t('exercise.instructions')}</h2>
        <p className="fitness-copy whitespace-pre-line">{exercise.description}</p>
      </section>

      <section aria-labelledby="exercise-video">
        <h2 id="exercise-video" className="fitness-section-title">{t('exercise.video')}</h2>
        {exercise.videoUrl ? (
          <YouTubeVideo url={exercise.videoUrl} title={exercise.name} />
        ) : (
          <p className="fitness-panel fitness-copy">{t('exercise.noVideo')}</p>
        )}
      </section>
    </FitnessScreen>
  );
}

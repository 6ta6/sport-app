'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import FitnessIcon from '@/components/ui/FitnessIcon';
import FitnessScreen, { FitnessPageTitle } from '@/components/ui/FitnessScreen';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';
import { getWorkouts } from '@/lib/workout-catalog';
import { completeSet } from '@/lib/workout-session';
import type { ActiveWorkout } from '@/lib/workout-session';
import { saveWorkout, useWorkoutSession } from '@/lib/workout-storage';

export default function TrainingPage() {
  const { language, t } = useLanguage();
  const session = useWorkoutSession();
  const [finished, setFinished] = useState<ActiveWorkout | null>(null);
  const completedHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (finished && session === null) completedHeading.current?.focus();
  }, [finished, session]);

  function handleCompleteSet() {
    if (!session) return;
    const next = completeSet(session);
    saveWorkout(next);
    if (!next) setFinished(session.workout);
  }

  if (session === undefined) return <FitnessScreen />;

  function workoutTitle(workout: ActiveWorkout) {
    if (workout.custom) return t('builder.workoutTitle');
    return getWorkouts(language).find(({ id }) => id === workout.workoutId)?.title ?? workout.title;
  }

  if (finished && !session) {
    const totalSets = finished.exercises.reduce((total, exercise) => total + exercise.sets, 0);
    return (
      <FitnessScreen centered>
        <div className="fitness-panel fitness-session-result">
          <span className="fitness-session-result__icon"><FitnessIcon name="check" /></span>
          <h1 className="fitness-page-title" tabIndex={-1} ref={completedHeading}>{t('training.finished')}</h1>
          <p className="fitness-copy">{workoutTitle(finished)}</p>
          <dl className="fitness-session-stats">
            <div>
              <dt>{t('training.finishedStats')}</dt>
              <dd>{finished.exercises.length}</dd>
            </div>
            <div>
              <dt>{t('training.setsCompleted')}</dt>
              <dd>{totalSets}</dd>
            </div>
          </dl>
          <Link href="/" className="fitness-button fitness-button--primary">{t('training.backHome')}</Link>
        </div>
      </FitnessScreen>
    );
  }

  if (!session) {
    return (
      <FitnessScreen centered>
        <div className="fitness-panel fitness-session-result">
          <span className="fitness-session-result__icon"><FitnessIcon name="training" /></span>
          <FitnessPageTitle title={t('training.noActive')} description={t('training.noActiveHint')} />
          <Link href="/builder" className="fitness-button fitness-button--primary">{t('training.backToBuilder')}</Link>
        </div>
      </FitnessScreen>
    );
  }

  const { workout, progress: { currentIndex, currentSet } } = session;
  const current = workout.exercises[currentIndex];
  const exerciseInfo = getExercises(language).find(({ id }) => id === current.exerciseId);
  const totalSets = workout.exercises.reduce((sum, item) => sum + item.sets, 0);
  const doneSets = workout.exercises.slice(0, currentIndex).reduce((sum, item) => sum + item.sets, 0) + currentSet - 1;

  return (
    <FitnessScreen>
      <section className="fitness-session-progress" aria-label={t('training.progress')}>
        <div className="fitness-session-progress__line">
          <p className="fitness-session-progress__name">{workoutTitle(workout)}</p>
          <p className="fitness-copy" aria-hidden="true">{doneSets} / {totalSets}</p>
        </div>
        <progress className="fitness-progress" aria-label={t('training.setsCompleted')} value={doneSets} max={totalSets} />
      </section>

      <section className="fitness-panel fitness-session-task" aria-labelledby="current-exercise">
        <div className="fitness-session-task__position" aria-live="polite" aria-atomic="true">
          <span>{t('training.exerciseLabel')} {currentIndex + 1} {t('training.of')} {workout.exercises.length}</span>
          <span>{t('training.setLabel')} {currentSet} {t('training.of')} {current.sets}</span>
        </div>
        <div className="fitness-session-task__name">
          {exerciseInfo && <span className="fitness-tag fitness-tag--accent">{t(`muscles.${exerciseInfo.muscleGroup}`)}</span>}
          <h1 id="current-exercise" className="fitness-page-title">{exerciseInfo?.name ?? t('training.unknownExercise')}</h1>
        </div>
        <dl className="fitness-session-task__reps">
          <dt>{t('training.reps')}</dt>
          <dd>{current.reps}</dd>
        </dl>
      </section>

      <div className="fitness-session-actions">
        <button type="button" onClick={handleCompleteSet} className="fitness-button fitness-button--primary">
          <FitnessIcon name="check" />{t('training.completeSet')}
        </button>
        {exerciseInfo && (
          <Link href={`/exercises/${current.exerciseId}`} className="fitness-button">
            <FitnessIcon name="exercises" />{t('training.reviewExercise')}
          </Link>
        )}
      </div>
    </FitnessScreen>
  );
}

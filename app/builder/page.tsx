'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ExerciseTags from '@/components/ui/ExerciseTags';
import FitnessIcon from '@/components/ui/FitnessIcon';
import FitnessScreen, { FitnessPageTitle } from '@/components/ui/FitnessScreen';
import { FitnessFilters } from '@/components/ui/FitnessFilters';

import type { Exercise, WorkoutExercise } from '@/types';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';
import { builderGoal } from '@/lib/workout-builder';
import { newWorkoutSession } from '@/lib/workout-session';
import { saveWorkout } from '@/lib/workout-storage';

const MIN_TARGET = 0;

type BuilderGroup = 'arms' | 'legs' | 'back' | 'shoulders' | 'chest' | 'core';

const GROUPS: BuilderGroup[] = [
  'arms', 'legs', 'back', 'shoulders', 'chest', 'core'
];

const FILTERS: { value: BuilderGroup | 'all'; labelKey: string }[] = [
  { value: 'all', labelKey: 'exercises.filterAll' },
  { value: 'arms', labelKey: 'exercises.filterArms' },
  { value: 'legs', labelKey: 'exercises.filterLegs' },
  { value: 'back', labelKey: 'exercises.filterBack' },
];

type SelectedExercises = Record<BuilderGroup, Exercise[]>;
type GroupTargets = Record<BuilderGroup, number>;

function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export default function BuilderPage() {
  const { language, t } = useLanguage();
  const exercises = getExercises(language);
  const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const groupExercises = (group: BuilderGroup) => exercises.filter((exercise) => exercise.muscleGroup === group);

  const [selected, setSelected] = useState<SelectedExercises>({
    arms: [],
    legs: [],
    back: [],
    shoulders: [],
    chest: [],
    core: [],
  });

  const [targets, setTargets] = useState<GroupTargets>({
    arms: 0,
    legs: 0,
    back: 0,
    shoulders: 0,
    chest: 0,
    core: 0,
  });

  const [activeFilter, setActiveFilter] = useState<BuilderGroup | 'all'>('all');

  const router = useRouter();

  const isAdded = (exercise: Exercise): boolean =>
    selected[exercise.muscleGroup as BuilderGroup]?.some((item) => item.id === exercise.id) ?? false;

  const addExercise = (exercise: Exercise): void => {
    const group = exercise.muscleGroup;
    if (group === 'combo') return;
    setSelected((prev) => {
      if (prev[group].some((item) => item.id === exercise.id)) return prev;
      return { ...prev, [group]: [...prev[group], exercise] };
    });
  };

  const removeExercise = (group: BuilderGroup, id: string): void => {
    setSelected((prev) => ({
      ...prev,
      [group]: prev[group].filter((item) => item.id !== id),
    }));
  };

  const changeTarget = (group: BuilderGroup, delta: number): void => {
    setTargets((prev) => {
      const newValue = builderGoal(groupExercises(group).length, prev[group] + delta);
      return { ...prev, [group]: newValue };
    });
  };

  const generateRandomWorkout = (): void => {
    const randomSelected: SelectedExercises = {
      arms: [], legs: [], back: [], shoulders: [], chest: [], core: []
    };

    GROUPS.forEach((group) => {
      randomSelected[group] = shuffle(groupExercises(group)).slice(0, targets[group]);
    });

    setSelected(randomSelected);
  };

  const totalSelected = GROUPS.reduce((sum, group) => sum + selected[group].length, 0);

  const canStart = totalSelected > 0 && GROUPS.every((group) => selected[group].length >= targets[group]);

  const startWorkout = (): void => {
    if (!canStart) return;
    const workoutExercises: WorkoutExercise[] = GROUPS.flatMap((group) =>
      selected[group].map((exercise) => ({
        exerciseId: exercise.id,
        sets: exercise.defaultSets,
        reps: exercise.defaultReps,
      }))
    );
    saveWorkout(newWorkoutSession({ custom: true, title: t('builder.workoutTitle'), exercises: workoutExercises }));
    router.push('/training');
  };

  const filteredExercises = exercises.filter((exercise) => {
    if (exercise.muscleGroup === 'combo') return false;
    return activeFilter === 'all' || exercise.muscleGroup === activeFilter;
  });

  return (
    <FitnessScreen>
      <FitnessPageTitle title={t('builder.title')} description={t('builder.subtitle')} />

      <section aria-labelledby="builder-plan">
        <h2 id="builder-plan" className="fitness-section-title">{t('builder.yourWorkout')}</h2>
        <div className="fitness-goals">
          {GROUPS.map((group) => {
            const items = selected[group].map((exercise) => exercisesById.get(exercise.id) ?? exercise);
            const label = t(`muscles.${group}`);
            const goalMet = items.length > 0 && items.length >= targets[group];

            return (
              <div key={group} className="fitness-panel fitness-goal">
                <h3 className="fitness-goal__heading">
                  <span>{label}</span>{' '}
                  <span className={goalMet ? 'fitness-goal__count fitness-goal__count--met' : 'fitness-goal__count'}>
                    {items.length}/{targets[group]}
                  </span>
                </h3>
                <div className="fitness-stepper">
                  <button
                    type="button"
                    className="fitness-stepper__button"
                    onClick={() => changeTarget(group, -1)}
                    disabled={targets[group] <= MIN_TARGET}
                    aria-label={`− ${label}`}
                  >−</button>
                  <span aria-label={`${t('builder.goal')}: ${targets[group]}`}>{targets[group]}</span>
                  <button
                    type="button"
                    className="fitness-stepper__button"
                    onClick={() => changeTarget(group, 1)}
                    disabled={targets[group] >= builderGoal(groupExercises(group).length)}
                    aria-label={`+ ${label}`}
                  >+</button>
                </div>

                {items.length > 0 && (
                  <ul className="fitness-goal__items" role="list">
                    {items.map((exercise) => (
                      <li key={exercise.id}>
                        <span>{exercise.name}</span>
                        <button
                          type="button"
                          className="fitness-stepper__button"
                          onClick={() => removeExercise(group, exercise.id)}
                          aria-label={`${t('builder.remove')}: ${exercise.name}`}
                        >×</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="fitness-builder-actions">
          <button type="button" className="fitness-button" onClick={generateRandomWorkout}>
            <FitnessIcon name="shuffle" />{t('builder.randomButton')}
          </button>
          <button
            type="button"
            className="fitness-button fitness-button--primary"
            onClick={startWorkout}
            disabled={!canStart}
            aria-describedby={canStart ? undefined : 'builder-start-hint'}
          >
            <FitnessIcon name="play" />{t('builder.startButton')}
          </button>
          {!canStart && <p id="builder-start-hint" className="fitness-copy">{t('builder.startHint')}</p>}
        </div>
      </section>

      <section aria-labelledby="builder-library">
        <h2 id="builder-library" className="fitness-section-title">{t('builder.libraryTitle')}</h2>
        <div className="fitness-builder-library">
          <p className="fitness-copy">{t('builder.libraryHint')}</p>
          <FitnessFilters
            options={FILTERS.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
            active={activeFilter}
            label={t('exercises.filterLabel')}
            onChange={setActiveFilter}
          />
          <ul className="fitness-catalog__list" role="list">
            {filteredExercises.map((exercise) => {
              const added = isAdded(exercise);
              return (
                <li key={exercise.id}>
                  <button
                    type="button"
                    onClick={() => addExercise(exercise)}
                    className="fitness-panel fitness-exercise-row"
                    aria-disabled={added || undefined}
                  >
                    <span className="fitness-exercise-row__header">
                      <span>
                        {exercise.name}
                        {added && <span className="fitness-exercise-row__added">{t('builder.addedLabel')}</span>}
                      </span>
                      <FitnessIcon name={added ? 'check' : 'plus'} />
                    </span>
                    <ExerciseTags exercise={exercise} t={t} showDifficulty={false} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </FitnessScreen>
  );
}

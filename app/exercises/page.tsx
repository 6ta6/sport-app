'use client';

import { useState } from 'react';
import Link from 'next/link';
import ExerciseTags from '@/components/ui/ExerciseTags';
import FitnessIcon from '@/components/ui/FitnessIcon';
import FitnessScreen, { FitnessPageTitle } from '@/components/ui/FitnessScreen';
import { FitnessFilters, FitnessSearch } from '@/components/ui/FitnessFilters';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';
import type { MuscleGroup } from '@/types';

type Filter = MuscleGroup | 'all';

const filters: { value: Filter; labelKey: string }[] = [
  { value: 'all', labelKey: 'exercises.filterAll' },
  { value: 'arms', labelKey: 'exercises.filterArms' },
  { value: 'legs', labelKey: 'exercises.filterLegs' },
  { value: 'back', labelKey: 'exercises.filterBack' },
  { value: 'shoulders', labelKey: 'exercises.filterShoulders' },
  { value: 'chest', labelKey: 'exercises.filterChest' },
  { value: 'core', labelKey: 'exercises.filterCore' },
  { value: 'combo', labelKey: 'exercises.filterCombo' },
];

export default function ExercisesPage() {
  const { language, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<Filter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const query = searchQuery.toLowerCase();
  const exercises = getExercises(language).filter((exercise) =>
    (activeFilter === 'all' || exercise.muscleGroup === activeFilter) &&
    exercise.name.toLowerCase().includes(query)
  );

  return (
    <FitnessScreen>
      <FitnessPageTitle title={t('exercises.title')} description={t('exercises.subtitle')} />
      <div className="fitness-filter-stack">
        <FitnessSearch label={t('exercises.search')} value={searchQuery} onChange={setSearchQuery} />
        <FitnessFilters
          label={t('exercises.filterLabel')}
          options={filters.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
          active={activeFilter}
          onChange={setActiveFilter}
        />
      </div>
      <div className="fitness-catalog">
        <p role="status" className="fitness-result-count">{t('exercises.found')}: {exercises.length}</p>
        <ul className="fitness-catalog__list" role="list">
          {exercises.map((exercise) => (
            <li key={exercise.id}>
              <Link href={`/exercises/${exercise.id}`} className="fitness-panel fitness-exercise-row" aria-labelledby={`title-${exercise.id}`}>
                <div className="fitness-exercise-row__header">
                  <h2 id={`title-${exercise.id}`}>{exercise.name}</h2>
                  <FitnessIcon name="chevron" />
                </div>
                <ExerciseTags exercise={exercise} t={t} />
                <p className="fitness-copy fitness-exercise-row__preview">{exercise.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </FitnessScreen>
  );
}

'use client';

import CategoryHeader from '@/components/CategoryHeader';
import WorkoutsList from '@/components/WorkoutsList';
import FitnessScreen from '@/components/ui/FitnessScreen';
import { useLanguage } from '@/lib/LanguageContext';
import { getWorkouts } from '@/lib/workout-catalog';
import { CATEGORY_LABELS, type WorkoutCategory } from '@/types';

export default function CategoryContent({ category }: { category: string }) {
  const { language } = useLanguage();

  if (!Object.keys(CATEGORY_LABELS).includes(category)) {
    return <FitnessScreen><CategoryHeader /></FitnessScreen>;
  }

  const currentCategory = category as WorkoutCategory;
  const workouts = getWorkouts(language).filter(({ categories }) => categories.includes(currentCategory));

  return (
    <FitnessScreen>
      <CategoryHeader category={currentCategory} workoutsCount={workouts.length} />
      <WorkoutsList workouts={workouts} />
    </FitnessScreen>
  );
}

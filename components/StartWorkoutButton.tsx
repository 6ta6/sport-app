'use client'; // Клиентский компонент: обрабатывает клик и работает с localStorage

import { useRouter } from 'next/navigation';
import type { WorkoutExercise } from '@/types';
import { useLanguage } from '@/lib/LanguageContext';
import { newWorkoutSession } from '@/lib/workout-session';
import { saveWorkout } from '@/lib/workout-storage';
import FitnessIcon from '@/components/ui/FitnessIcon';

// Пропсы — данные тренировки, которую запускаем
type Props = {
  workoutId: string;
  workoutTitle: string;
  exercises: WorkoutExercise[];
};

export default function StartWorkoutButton({ workoutId, workoutTitle, exercises }: Props) {
  const router = useRouter();
  // Достаём функцию перевода из контекста языка
  const { t } = useLanguage();

  const handleClick = (): void => {
    if (exercises.length === 0) return;
    saveWorkout(newWorkoutSession({ workoutId, title: workoutTitle, exercises }));
    router.push('/training');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="fitness-button fitness-button--primary"
    >
      <FitnessIcon name="play" />
      {t('workouts.startButton')}
    </button>
  );
}

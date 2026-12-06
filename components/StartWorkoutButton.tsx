'use client'; // Клиентский компонент: обрабатывает клик и работает с localStorage

import { useRouter } from 'next/navigation';
import type { WorkoutExercise } from '@/types';
import { useLanguage } from '@/lib/LanguageContext';
import { newWorkoutSession } from '@/lib/workout-session';
import { saveWorkout } from '@/lib/workout-storage';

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
      onClick={handleClick}
      className="rounded-full bg-green-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-600"
    >
      {/* Текст кнопки берём из переводов.
          Эмодзи уже входит в значение ключа 'workouts.startButton'. */}
      {t('workouts.startButton')}
    </button>
  );
}

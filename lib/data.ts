import type { Language } from './translations';
import type { Exercise } from '@/types';
import exercisesRu from '@/data/exercises.json';
import exercisesEn from '@/data/exercises.en.json';

export function getExercises(language: Language): Exercise[] {
  return (language === 'en' ? exercisesEn : exercisesRu) as Exercise[];
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import StartWorkoutButton from '@/components/StartWorkoutButton';
import YouTubeVideo from '@/components/YouTubeVideo';
import FitnessIcon from '@/components/ui/FitnessIcon';
import { FitnessSearch } from '@/components/ui/FitnessFilters';
import { useLanguage } from '@/lib/LanguageContext';
import { getExercises } from '@/lib/data';
import type { Workout } from '@/types';

export default function WorkoutsList({ workouts }: { workouts: Workout[] }) {
  const { language, t } = useLanguage();
  const exercisesById = new Map(getExercises(language).map((exercise) => [exercise.id, exercise]));
  const [searchQuery, setSearchQuery] = useState('');
  const query = searchQuery.toLowerCase();
  const filteredWorkouts = workouts.filter(({ title, description }) =>
    title.toLowerCase().includes(query) || description.toLowerCase().includes(query)
  );

  return (
    <>
      <FitnessSearch label={t('workouts.search')} value={searchQuery} onChange={setSearchQuery} />
      {filteredWorkouts.length === 0 ? (
        <p role="status" className="fitness-panel fitness-copy">{t('workouts.notFound')}</p>
      ) : (
        <div className="fitness-workout-list">
          {filteredWorkouts.map((workout) => (
            <article key={workout.id} className="fitness-panel fitness-workout">
              <div>
                <h2 className="fitness-card-title">{workout.title}</h2>
                <p className="fitness-copy">{workout.description}</p>
              </div>

              <StartWorkoutButton workoutId={workout.id} workoutTitle={workout.title} exercises={workout.exercises} />

              <ol className="fitness-plan" role="list">
                {workout.exercises.map((item, index) => {
                  const exercise = exercisesById.get(item.exerciseId);
                  return (
                    <li key={index} className="fitness-plan__item">
                      <span className="fitness-plan__index" aria-hidden="true">{index + 1}</span>
                      {exercise ? (
                        <Link href={`/exercises/${exercise.id}`} className="fitness-plan__link">
                          <span>{exercise.name}</span>
                          <span className="fitness-plan__dose">{item.sets} × {item.reps}</span>
                          <FitnessIcon name="chevron" />
                        </Link>
                      ) : (
                        <span className="fitness-plan__link">
                          <span>{t('training.unknownExercise')}</span>
                          <span className="fitness-plan__dose">{item.sets} × {item.reps}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>

              {workout.videoUrl && <YouTubeVideo url={workout.videoUrl} title={workout.title} />}
            </article>
          ))}
        </div>
      )}
    </>
  );
}

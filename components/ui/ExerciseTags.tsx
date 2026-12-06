import type { Equipment, Exercise } from '@/types';

const equipmentKeys: Record<Equipment, string> = {
  none: 'equipment.none',
  dumbbells: 'equipment.dumbbells',
  barbell: 'equipment.barbell',
  kettlebell: 'equipment.kettlebell',
  'pull-up-bar': 'equipment.pullUpBar',
  bench: 'equipment.bench',
};

export default function ExerciseTags({
  exercise,
  t,
  showDifficulty = true,
}: {
  exercise: Exercise;
  t: (key: string) => string;
  showDifficulty?: boolean;
}) {
  return (
    <span className="fitness-tags">
      <span className="fitness-tag fitness-tag--accent">{t(`muscles.${exercise.muscleGroup}`)}</span>
      {exercise.secondaryMuscles?.map((muscle) => (
        <span key={muscle} className="fitness-tag">{t(`muscles.${muscle}`)}</span>
      ))}
      <span className="fitness-tag">{t(equipmentKeys[exercise.equipment])}</span>
      {showDifficulty && <span className="fitness-tag">{t(`difficulty.${exercise.difficulty}`)}</span>}
    </span>
  );
}

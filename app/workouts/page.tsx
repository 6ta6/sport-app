'use client';

import FitnessCardLink from '@/components/ui/FitnessCardLink';
import { useLanguage } from '@/lib/LanguageContext';
import { getWorkouts } from '@/lib/workout-catalog';

const CATEGORIES = ['wrestlers', 'crossfit', 'martial-arts'] as const;

export default function WorkoutsPage() {
  const { language, t } = useLanguage();
  const workouts = getWorkouts(language);
  const [titleLead, ...titleRest] = t('workouts.title').split(' ');
  const number = new Intl.NumberFormat(language);
  const plural = new Intl.PluralRules(language);

  return (
    <main id="workouts-content" tabIndex={-1} className="fitness-container">
      <div className="fitness-hero">
        <h1 className="fitness-hero__title">
          <span>{titleLead}</span>{' '}
          <span className="fitness-hero__title-accent">{titleRest.join(' ')}</span>
        </h1>
        <p className="fitness-hero__description">{t('workouts.subtitle')}</p>
      </div>

      <section aria-labelledby="workouts-categories">
        <h2 id="workouts-categories" className="fitness-section-title">{t('workouts.categories')}</h2>
        <ul className="fitness-card-list" role="list">
          {CATEGORIES.map((id) => {
            const count = workouts.filter(({ categories }) => categories.includes(id)).length;

            return (
              <li key={id} className={id === 'wrestlers' ? 'fitness-card-list__wide' : undefined}>
                <FitnessCardLink
                  href={`/workouts/${id}`}
                  title={t(`categories.${id}`)}
                  detail={`${number.format(count)} ${t(`workouts.count.${plural.select(count)}`)}`}
                  discipline={id}
                />
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}

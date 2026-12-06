'use client';

import Image from 'next/image';
import Link from 'next/link';
import FitnessIcon from '@/components/ui/FitnessIcon';
import { FitnessPageTitle } from '@/components/ui/FitnessScreen';
import { useLanguage } from '@/lib/LanguageContext';
import type { WorkoutCategory } from '@/types';

type Props =
  | { category: WorkoutCategory; workoutsCount: number }
  | { category?: undefined; workoutsCount?: undefined };

export default function CategoryHeader({ category, workoutsCount }: Props) {
  const { language, t } = useLanguage();
  const plural = new Intl.PluralRules(language);
  const number = new Intl.NumberFormat(language);

  return (
    <div className="fitness-category-header">
      <Link href="/workouts" className="fitness-back"><FitnessIcon name="back" />{t('back')}</Link>
      {category ? (
        <div className="fitness-category-hero" data-discipline={category}>
          <Image src={`/images/categories/${category}.webp`} alt="" fill loading="eager" />
          <div className="fitness-category-hero__copy">
            <h1 className="fitness-page-title">{t(`categories.${category}`)}</h1>
            <p>{number.format(workoutsCount)} {t(`workouts.count.${plural.select(workoutsCount)}`)}</p>
          </div>
        </div>
      ) : (
        <FitnessPageTitle title={t('workouts.categoryNotFound')} description={t('workouts.categoryNotFoundDesc')} />
      )}
    </div>
  );
}

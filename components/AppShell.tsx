'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import FitnessTabBar from '@/components/FitnessTabBar';
import FitnessIcon from '@/components/ui/FitnessIcon';

export default function AppShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const isWorkoutsHome = pathname === '/' || pathname === '/workouts' || pathname === '/workouts/';

  function toggleLanguage() {
    setLanguage(language === 'ru' ? 'en' : 'ru');
  }

  return (
    <div className="fitness-shell">
      <header className="fitness-header">
        <div className="fitness-container fitness-header__inner">
          <a href={isWorkoutsHome ? '#workouts-content' : '#screen-content'} className="fitness-skip">
            {t(isWorkoutsHome ? 'workouts.skip' : 'app.skip')}
          </a>
          <span className="fitness-wordmark" translate="no">
            <span className="fitness-wordmark__mark"><FitnessIcon name="mark" /></span>
            <span>Sport <span className="fitness-wordmark__secondary">App</span></span>
          </span>
          <button type="button" className="fitness-locale" onClick={toggleLanguage} aria-label={t('language.switch')}>
            <FitnessIcon name="language" />
            {language === 'ru' ? 'EN' : 'RU'}
          </button>
        </div>
      </header>

      <div className="fitness-shell__content">
        {children}
      </div>
      <FitnessTabBar pathname={pathname} t={t} />
    </div>
  );
}

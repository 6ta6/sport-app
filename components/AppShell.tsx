'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import FitnessTabBar from '@/components/FitnessTabBar';
import FitnessIcon from '@/components/ui/FitnessIcon';
import { LEGAL_ROUTES, LegalLinks, WaiverScreen } from '@/components/LegalDocuments';
import { useLegalAcceptance } from '@/lib/legal-acceptance';

export default function AppShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const isWorkoutsHome = pathname === '/' || pathname === '/workouts' || pathname === '/workouts/';
  const isLegalPage = Object.values(LEGAL_ROUTES).some((route) => pathname === route || pathname === route + '/');
  const acceptance = useLegalAcceptance();
  const showsApp = !isLegalPage && acceptance === true;
  const contentId = showsApp && isWorkoutsHome ? 'workouts-content' : 'screen-content';

  function toggleLanguage() {
    setLanguage(language === 'ru' ? 'en' : 'ru');
  }

  function focusAppContent() {
    window.requestAnimationFrame(() => {
      document.getElementById(isWorkoutsHome ? 'workouts-content' : 'screen-content')?.focus();
    });
  }

  return (
    <div className="fitness-shell">
      <header className="fitness-header">
        <div className="fitness-container fitness-header__inner">
          <a href={'#' + contentId} className="fitness-skip">
            {t(showsApp && isWorkoutsHome ? 'workouts.skip' : 'app.skip')}
          </a>
          <span className="fitness-wordmark" translate="no">
            <span className="fitness-wordmark__mark"><FitnessIcon name="mark" /></span>
            <span>Athletic <span className="fitness-wordmark__secondary">System</span></span>
          </span>
          <button type="button" className="fitness-locale" onClick={toggleLanguage} aria-label={t('language.switch')}>
            <FitnessIcon name="language" />
            {language === 'ru' ? 'EN' : 'RU'}
          </button>
        </div>
      </header>

      <div className={showsApp ? 'fitness-shell__content' : 'fitness-shell__content fitness-shell__content--no-tabs'}>
        {isLegalPage || showsApp ? children : acceptance === null
          ? <main id={contentId} tabIndex={-1} aria-busy="true" />
          : <WaiverScreen onAccepted={focusAppContent} />}
        {(showsApp || isLegalPage) && <LegalLinks />}
      </div>
      {showsApp && <FitnessTabBar pathname={pathname} t={t} />}
    </div>
  );
}

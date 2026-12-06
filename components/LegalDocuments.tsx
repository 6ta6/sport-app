'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { acceptTerms, TERMS_VERSION } from '@/lib/legal-acceptance';
import { LEGAL_CONTENT } from '@/lib/legal-content';
import type { LegalSection } from '@/lib/legal-content';
import FitnessScreen from './ui/FitnessScreen';

export const LEGAL_ROUTES = {
  terms: '/terms',
  privacy: '/privacy-policy',
} as const;

function LegalSections({ sections }: { sections: LegalSection[] }) {
  return sections.map(({ title, text, links }) => (
    <section key={title} className="fitness-legal__section">
      <h2>{title}</h2>
      <p className="fitness-copy">{text}</p>
      {links?.map(({ href, label }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="fitness-back">
          {label}
        </a>
      ))}
    </section>
  ));
}

export function LegalLinks() {
  const { language } = useLanguage();
  const copy = LEGAL_CONTENT[language];
  return (
    <footer className="fitness-container fitness-legal__footer">
      {/* This also works on the public export with JavaScript disabled. */}
      <a href={LEGAL_ROUTES.terms} className="fitness-back">{copy.terms}</a>
      <a href={LEGAL_ROUTES.privacy} className="fitness-back">{copy.privacy}</a>
    </footer>
  );
}

export function LegalPage({ document }: { document: keyof typeof LEGAL_ROUTES }) {
  const { language } = useLanguage();
  const copy = LEGAL_CONTENT[language];
  const alternateLanguage = language === 'ru' ? 'en' : 'ru';
  const alternate = LEGAL_CONTENT[alternateLanguage];
  return (
    <FitnessScreen>
      <div className="fitness-page-heading">
        <h1 className="fitness-page-title">{copy[document]}</h1>
        <p className="fitness-copy">{copy.draft}</p>
        {document === 'terms' && <p className="fitness-copy">{copy.version} {TERMS_VERSION}</p>}
      </div>
      <div className="fitness-panel fitness-legal__body">
        <LegalSections sections={document === 'terms' ? [...copy.safety, ...copy.termsSections] : copy.privacySections} />
      </div>
      {document === 'privacy' && (
        <details lang={alternateLanguage} className="fitness-panel fitness-legal__disclosure">
          <summary>{alternate.privacy}</summary>
          <div className="fitness-legal__body">
            <p className="fitness-copy">{alternate.draft}</p>
            <LegalSections sections={alternate.privacySections} />
          </div>
        </details>
      )}
      <Link href="/" className="fitness-back">{copy.openApp}</Link>
    </FitnessScreen>
  );
}

export function WaiverScreen({ onAccepted }: { onAccepted: () => void }) {
  const { language } = useLanguage();
  const copy = LEGAL_CONTENT[language];
  const heading = useRef<HTMLHeadingElement>(null);
  const [saveError, setSaveError] = useState(false);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    heading.current?.focus();
  }, [declined]);

  function handleAccept() {
    if (acceptTerms()) onAccepted();
    else setSaveError(true);
  }

  function handleDecline() {
    setSaveError(false);
    setDeclined(true);
  }

  return (
    <FitnessScreen>
      <div className="fitness-page-heading">
        <h1 ref={heading} tabIndex={-1} className="fitness-page-title">{declined ? copy.declined : copy.gate}</h1>
        <p className="fitness-copy">{declined ? copy.declineNotice : copy.intro}</p>
        <p className="fitness-copy">{copy.draft}</p>
      </div>
      <div className="fitness-panel fitness-legal__body">
        <LegalSections sections={copy.safety} />
      </div>
      <div className="fitness-legal__body">
        <details className="fitness-panel fitness-legal__disclosure">
          <summary>{copy.terms}</summary>
          <div className="fitness-legal__body">
            <p className="fitness-copy">{copy.version} {TERMS_VERSION}</p>
            <LegalSections sections={copy.termsSections} />
          </div>
        </details>
        <details className="fitness-panel fitness-legal__disclosure">
          <summary>{copy.privacy}</summary>
          <div className="fitness-legal__body"><LegalSections sections={copy.privacySections} /></div>
        </details>
      </div>
      <div className="fitness-legal__body">
        {declined ? (
          <button type="button" className="fitness-button" onClick={() => setDeclined(false)}>
            {copy.reviewTerms}
          </button>
        ) : (
          <>
            <p id="terms-acceptance-notice" className="fitness-copy">{copy.notice}</p>
            <button type="button" className="fitness-button fitness-button--primary"
              onClick={handleAccept} aria-describedby="terms-acceptance-notice">
              {copy.accept}
            </button>
            <button type="button" className="fitness-button" onClick={handleDecline}>
              {copy.decline}
            </button>
            {saveError && <p role="alert" className="fitness-copy">{copy.saveError}</p>}
          </>
        )}
      </div>
    </FitnessScreen>
  );
}

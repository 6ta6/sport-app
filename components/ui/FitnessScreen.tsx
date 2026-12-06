import type { ReactNode } from 'react';

export default function FitnessScreen({ children, centered = false }: { children?: ReactNode; centered?: boolean }) {
  return (
    <main id="screen-content" tabIndex={-1} className={`fitness-container fitness-screen${centered ? ' fitness-screen--centered' : ''}`}>
      {children}
    </main>
  );
}

export function FitnessPageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="fitness-page-heading">
      <h1 className="fitness-page-title">{title}</h1>
      {description && <p className="fitness-copy">{description}</p>}
    </div>
  );
}

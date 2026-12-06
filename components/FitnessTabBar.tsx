import Link from 'next/link';
import FitnessIcon from '@/components/ui/FitnessIcon';

const TABS = [
  { href: '/workouts', icon: 'workouts', labelKey: 'nav.workouts' },
  { href: '/exercises', icon: 'exercises', labelKey: 'nav.exercises' },
  { href: '/builder', icon: 'builder', labelKey: 'nav.builder' },
  { href: '/training', icon: 'training', labelKey: 'nav.training' },
] as const;

export default function FitnessTabBar({ pathname, t }: { pathname: string; t: (key: string) => string }) {
  const activePath = pathname === '/' ? '/workouts' : pathname;

  return (
    <nav aria-label={t('nav.label')} className="fitness-tabs">
      <ul className="fitness-tabs__list">
        {TABS.map(({ href, icon, labelKey }) => {
          const active = activePath === href || activePath.startsWith(href + '/');
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined} className="fitness-tabs__link">
                <span className="fitness-tabs__icon">
                  <FitnessIcon name={icon} />
                </span>
                <span className="fitness-tabs__label">{t(labelKey)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

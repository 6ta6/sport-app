'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const NAV_ITEMS = [
  { href: '/workouts', icon: '🏋️', labelKey: 'nav.workouts' },
  { href: '/exercises', icon: '💪', labelKey: 'nav.exercises' },
  { href: '/builder', icon: '🛠️', labelKey: 'nav.builder' },
  { href: '/training', icon: '🚀', labelKey: 'nav.training' },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const path = usePathname();
  const activePath = path === '/' ? '/workouts' : path;

  return (
    <>
      <button
        onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}
        aria-label={t('language.switch')}
        className="fixed z-50 rounded-full border border-gray-700 bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-gray-700"
        style={{
          top: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)',
          right: 'calc(env(safe-area-inset-right, 0px) + 0.75rem)',
        }}
      >
        {language === 'ru' ? 'EN' : 'RU'}
      </button>

      <div style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 3.5rem)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}>
        {children}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-700 bg-gray-800" style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const active = activePath === item.href || activePath.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={'flex min-h-11 flex-col items-center justify-center gap-0.5 px-2 text-[10px] transition-colors ' +
                  (active ? 'text-orange-400' : 'text-gray-400 hover:text-gray-200')}
              >
                <span aria-hidden="true" className="text-xl">{item.icon}</span>
                {t(item.labelKey)}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

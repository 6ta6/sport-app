const glyphs = {
  mark: <g fill="currentColor" stroke="none">
    <path d="M8.5 3.5h14l-3.9 4.2h-7.5L8.7 10.3h9.9L9 20.5H1.5l4-4.2h5l2.2-2.5H0Z" />
    <path d="M20.5 11h3.5l-8.8 9.5h-3.5Z" opacity=".58" />
  </g>,
  language: <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.2 3.6 5 3.6 8.5s-1.2 6.3-3.6 8.5c-2.4-2.2-3.6-5-3.6-8.5S9.6 5.7 12 3.5Z" />
  </>,
  workouts: <>
    <path d="M8 12h8M3 10v4m18-4v4" />
    <rect x="4" y="7" width="4" height="10" rx="1.25" />
    <rect x="16" y="7" width="4" height="10" rx="1.25" />
  </>,
  exercises: <>
    <path d="M12 6.5C9.6 4.8 6.8 4.6 3.5 5.3v13.4c3.3-.7 6.1-.5 8.5 1.3 2.4-1.8 5.2-2 8.5-1.3V5.3c-3.3-.7-6.1-.5-8.5 1.2Zm0 0V20" />
    <path d="M6.5 9.5h2.3m-2.3 3h2.3m6.4-3h2.3m-2.3 3h2.3" />
  </>,
  builder: <>
    <path d="M3.5 3.5h6v6h-6zm11 0h6v6h-6zm-11 11h6v6h-6zm14 0v6m-3-3h6" />
  </>,
  training: <path d="M2.5 12h4.2l2.5-5.8 4.1 11.6 2.5-5.8h5.7" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  back: <path d="m14 6-6 6 6 6m-6-6h13" />,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></>,
  play: <path d="m9 5 11 7-11 7Z" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  shuffle: <path d="M3 6h3c4.5 0 6 12 11 12h4m-4-4 4 4-4 4M3 18h3c1.7 0 3-1.6 4.4-4m3.3-4C14.7 7.8 15.8 6 17 6h4m-4-4 4 4-4 4" />,
};

export type FitnessIconName = keyof typeof glyphs;

export default function FitnessIcon({ name, className }: { name: FitnessIconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyphs[name]}
    </svg>
  );
}

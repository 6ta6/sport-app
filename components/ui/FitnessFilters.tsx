import FitnessIcon from './FitnessIcon';

export function FitnessSearch({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="fitness-search">
      <FitnessIcon name="search" />
      <input
        type="search"
        name="search"
        autoComplete="off"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function FitnessFilters<T extends string>({
  options,
  active,
  label,
  onChange,
}: {
  options: { value: T; label: string }[];
  active: T;
  label: string;
  onChange: (value: T) => void;
}) {
  return (
    <div className="fitness-filters" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="fitness-filter"
          aria-pressed={option.value === active}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { Crosshair } from 'lucide-react';

interface CustomBossBarProps {
  activeValue: number;
  error: string | null;
  onLaunchCustom: (value: number) => void;
}

const PRESETS = [
  { value: 420, label: '420' },
  { value: 1729, label: '1,729 (Taxicab)' },
  { value: 9999, label: '9,999' },
  { value: 65536, label: '2¹⁶ (65,536)' },
  { value: 215441, label: '215,441 (4-Wild)' },
] as const;

export function CustomBossBar({ activeValue, error, onLaunchCustom }: CustomBossBarProps) {
  const [rawInput, setRawInput] = useState<string>(String(activeValue));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = rawInput.replace(/[,\s_]/g, '');
    const parsed = Number(cleaned);
    onLaunchCustom(parsed);
  }

  return (
    <section className="custom-boss-bar" aria-label="Custom Boss Launcher">
      <form className="custom-boss-form" onSubmit={handleSubmit}>
        <label htmlFor="custom-boss-input" className="custom-boss-label">
          Composite Boss (4 – 1,000,000):
        </label>
        <div className="custom-boss-controls">
          <input
            id="custom-boss-input"
            type="text"
            inputMode="numeric"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="e.g. 2520"
            className="custom-boss-input"
          />
          <button type="submit" className="primary-btn">
            <Crosshair size={15} aria-hidden="true" />
            Spawn Boss
          </button>
        </div>
      </form>

      <div className="custom-presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            className={
              activeValue === preset.value
                ? 'preset-chip preset-chip--active'
                : 'preset-chip'
            }
            onClick={() => {
              setRawInput(String(preset.value));
              onLaunchCustom(preset.value);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="custom-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

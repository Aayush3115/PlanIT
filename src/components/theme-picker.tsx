'use client';

import { useEffect, useState } from 'react';

const themes = [
  { id: 'meadow', label: 'Meadow', color: '#40542c' },
  { id: 'ocean', label: 'Ocean', color: '#315d78' },
  { id: 'lavender', label: 'Lavender', color: '#644b7d' },
  { id: 'sunset', label: 'Sunset', color: '#82532e' },
] as const;

type Theme = (typeof themes)[number]['id'];
const storageKey = 'planit-color-theme';

function applyTheme(theme: Theme) {
  document.documentElement.dataset.plannerTheme = theme;
}

export function ThemePicker() {
  const [selected, setSelected] = useState<Theme>('meadow');

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    const theme = themes.find((item) => item.id === saved)?.id ?? 'meadow';
    const timer = window.setTimeout(() => {
      setSelected(theme);
      applyTheme(theme);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function chooseTheme(theme: Theme) {
    setSelected(theme);
    applyTheme(theme);
    window.localStorage.setItem(storageKey, theme);
  }

  return <section className="theme-picker" aria-label="Theme colors">
    <span className="theme-picker-title">Theme colors</span>
    <div className="theme-picker-options" role="group" aria-label="Choose a color theme">
      {themes.map((theme) => <button key={theme.id} type="button" className="theme-option" aria-pressed={selected === theme.id} onClick={() => chooseTheme(theme.id)}>
        <span className="theme-swatch" style={{ backgroundColor: theme.color }} aria-hidden="true" />{theme.label}
      </button>)}
    </div>
  </section>;
}

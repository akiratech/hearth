import { useEffect, useState } from 'react';

const KEY = 'hearth-appearance-v1';
const options = {
  theme: ['system', 'light', 'dark'],
  surfaces: ['system', 'glass', 'solid'],
  contrast: ['system', 'standard', 'strong'],
};
function readPreferences() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
  return Object.fromEntries(Object.entries(options).map(([key, values]) => [key, values.includes(saved?.[key]) ? saved[key] : 'system']));
}

export default function ThemeControls() {
  const [preferences, setPreferences] = useState(readPreferences);
  useEffect(() => {
    const queries = [
      window.matchMedia('(prefers-color-scheme: dark)'),
      window.matchMedia('(prefers-reduced-transparency: reduce)'),
      window.matchMedia('(prefers-contrast: more)'),
    ];
    const apply = () => {
      const root = document.documentElement;
      root.classList.toggle('dark', preferences.theme === 'dark' || (preferences.theme === 'system' && queries[0].matches));
      root.classList.toggle('solid-surfaces', preferences.surfaces === 'solid' || (preferences.surfaces === 'system' && queries[1].matches));
      root.classList.toggle('strong-contrast', preferences.contrast === 'strong' || (preferences.contrast === 'system' && queries[2].matches));
    };
    apply();
    queries.forEach(query => query.addEventListener('change', apply));
    try { localStorage.setItem(KEY, JSON.stringify(preferences)); } catch { /* Settings still work for this visit. */ }
    return () => queries.forEach(query => query.removeEventListener('change', apply));
  }, [preferences]);

  return (
    <fieldset className="appearance-controls mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 pb-3 text-xs sm:px-6">
      <legend className="sr-only">Appearance and accessibility</legend>
      {Object.entries(options).map(([key, values]) => (
        <label key={key} className="flex items-center gap-2">
          <span className="capitalize">{key}</span>
          <select aria-label={key === 'surfaces' ? 'Surface transparency' : key} value={preferences[key]} onChange={event => setPreferences(current => ({ ...current, [key]: event.target.value }))} className="focus-ring rounded-lg border border-input bg-card px-2 py-1.5 capitalize text-foreground">
            {values.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
          </select>
        </label>
      ))}
    </fieldset>
  );
}

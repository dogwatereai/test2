
import React from 'react';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import type { Theme } from '../hooks/useTheme';

interface SettingsViewProps {
  onBack: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ onBack, theme, setTheme }) => {
  const options: { value: Theme; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System Default' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Menu</span>
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
        <div className="w-20"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Appearance</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Choose how Math Mentor looks to you. Select a theme below.</p>
            <div className="rounded-lg bg-white dark:bg-slate-800 shadow-sm p-4">
              <fieldset>
                <legend className="sr-only">Theme</legend>
                <div className="space-y-4">
                  {options.map((option) => (
                    <div key={option.value} className="flex items-center">
                      <input
                        id={option.value}
                        name="theme-notification"
                        type="radio"
                        value={option.value}
                        checked={theme === option.value}
                        onChange={() => setTheme(option.value)}
                        className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor={option.value} className="ml-3 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsView;

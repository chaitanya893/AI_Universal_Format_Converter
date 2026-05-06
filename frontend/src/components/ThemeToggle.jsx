import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-white/5 dark:bg-white/5 border border-white/10 hover:border-violet-500/50 transition-all duration-300 group overflow-hidden relative"
      aria-label="Toggle Theme"
    >
      <div className="relative z-10">
        {theme === 'dark' ? (
          <Sun size={20} className="text-violet-400 group-hover:rotate-45 transition-transform duration-500" />
        ) : (
          <Moon size={20} className="text-indigo-600 group-hover:-rotate-12 transition-transform duration-500" />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

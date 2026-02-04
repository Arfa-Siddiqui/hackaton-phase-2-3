'use client'

/**
 * ThemeToggle Component - Task T043
 * Premium theme toggle with smooth transitions, tooltip, and ARIA support
 * Sun/moon icon with smooth transition between themes
 */

import React, { useState } from 'react';
import { Button } from './Button';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [showTooltip, setShowTooltip] = useState(false);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleTheme}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        className="rounded-full transition-all duration-300 hover:scale-110 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      >
        <div className="relative w-5 h-5">
          {/* Sun icon with fade transition */}
          <Sun
            className={`absolute inset-0 transition-all duration-300 ${
              resolvedTheme === 'dark'
                ? 'rotate-0 scale-100 opacity-100'
                : 'rotate-90 scale-0 opacity-0'
            }`}
          />
          {/* Moon icon with fade transition */}
          <Moon
            className={`absolute inset-0 transition-all duration-300 ${
              resolvedTheme === 'dark'
                ? '-rotate-90 scale-0 opacity-0'
                : 'rotate-0 scale-100 opacity-100'
            }`}
          />
        </div>
      </Button>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute top-full right-0 mt-2 px-2 py-1 text-xs font-medium text-white bg-zinc-900 dark:bg-zinc-700 rounded shadow-lg whitespace-nowrap animate-fade-in">
          {resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
        </div>
      )}
    </div>
  );
}

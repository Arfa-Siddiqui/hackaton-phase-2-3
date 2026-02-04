/**
 * Premium TaskEmpty Component
 * Professional empty state with modern illustration
 * Silicon Valley aesthetic with subtle animations
 */

import React from 'react';
import { CheckCircle2, Sparkles, Trophy, Zap } from 'lucide-react';

interface TaskEmptyProps {
  filterMode?: 'all' | 'active' | 'completed';
}

export function TaskEmpty({ filterMode = 'all' }: TaskEmptyProps) {
  const getMessage = () => {
    switch (filterMode) {
      case 'completed':
        return {
          title: 'No completed tasks yet',
          description: 'Tasks you complete will appear here. Start checking off some todos!',
          icon: <CheckCircle2 className="w-20 h-20 text-zinc-300 dark:text-zinc-600" strokeWidth={1.5} />,
          accent: 'from-zinc-400 to-zinc-500',
        };
      case 'active':
        return {
          title: 'All caught up!',
          description: 'Amazing work! All your tasks are completed. Time to celebrate.',
          icon: <Trophy className="w-20 h-20 text-success-400 dark:text-success-500" strokeWidth={1.5} />,
          accent: 'from-success-400 to-success-600',
        };
      default:
        return {
          title: 'Your workspace is empty',
          description: 'Start your productivity journey by creating your first task.',
          icon: <Sparkles className="w-20 h-20 text-primary-400 dark:text-primary-500" strokeWidth={1.5} />,
          accent: 'from-primary-400 to-primary-600',
        };
    }
  };

  const { title, description, icon, accent } = getMessage();

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center animate-fade-in-up">
      {/* Premium glassmorphic card container */}
      <div className="relative max-w-md">
        {/* Decorative gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-5 rounded-3xl blur-2xl`} />

        <div className="relative glass-light rounded-3xl p-12 border border-zinc-200/50 dark:border-zinc-800/50">
          {/* Animated icon */}
          <div className="mb-6 relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`w-24 h-24 bg-gradient-to-br ${accent} opacity-10 rounded-full animate-pulse-slow`} />
            </div>
            <div className="relative flex items-center justify-center animate-bounce-subtle">
              {icon}
            </div>
          </div>

          {/* Title with tight tracking */}
          <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight">
            {title}
          </h3>

          {/* Description */}
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
            {description}
          </p>

          {/* Helpful hint for empty state */}
          {filterMode === 'all' && (
            <div className="mt-8 flex flex-col items-center gap-3 animate-fade-in animation-delay-300">
              {/* Animated arrow pointing up */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 bg-primary-500/10 rounded-full animate-ping" />
                </div>
                <Zap className="relative w-6 h-6 text-primary-500 animate-bounce" strokeWidth={2} />
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50">
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Press
                </span>
                <kbd className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-mono text-xs text-primary-600 dark:text-primary-400 font-semibold">
                  N
                </kbd>
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  to create your first task
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

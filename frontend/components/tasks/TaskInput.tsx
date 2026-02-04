'use client'

/**
 * Premium Command-Bar Style TaskInput Component
 * Floating, centered input with keyboard shortcuts
 * Silicon Valley aesthetic with glassmorphism and micro-interactions
 */

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Plus, Command, Sparkles } from 'lucide-react';
import { apiPost } from '@/lib/api-client';
import type { TaskCreateRequest } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TaskInputProps {
  onTaskCreated: () => void;
}

const MAX_CHARACTERS = 200;

export function TaskInput({ onTaskCreated }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut: Press 'N' to focus input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only trigger if not already typing in an input
      if (e.key.toLowerCase() === 'n' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Calculate character count and determine color
  const characterCount = title.length;
  const isNearLimit = characterCount > 150;
  const isAtLimit = characterCount > 190;
  const isOverLimit = characterCount > MAX_CHARACTERS;

  const getCounterColor = () => {
    if (isOverLimit) return 'text-error-600 dark:text-error-400';
    if (isAtLimit) return 'text-error-500 dark:text-error-400';
    if (isNearLimit) return 'text-warning-600 dark:text-warning-400';
    return 'text-gray-500 dark:text-gray-400';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!title.trim()) {
      setError('Please enter a task title');
      return;
    }

    if (isOverLimit) {
      setError(`Title must be ${MAX_CHARACTERS} characters or less`);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const taskData: TaskCreateRequest = {
        title: title.trim(),
        completed: false,
      };

      await apiPost('/api/tasks', taskData);

      // Show success animation
      setShowSuccess(true);

      // Clear form
      setTitle('');

      // Notify parent
      onTaskCreated();

      // Hide success animation after delay
      setTimeout(() => {
        setShowSuccess(false);
      }, 1000);

      // Re-focus input for next task
      inputRef.current?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Premium command-bar style card */}
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl transition-all duration-300',
          'glass border-shine',
          'shadow-lg hover:shadow-xl',
          isFocused && 'ring-2 ring-primary-500/50 shadow-2xl'
        )}
      >
        <form onSubmit={handleSubmit} className="p-1">
          <div className="relative">
            {/* Floating command hint - responsive */}
            {!isFocused && !title && (
              <div className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                <Sparkles className="w-4 sm:w-5 h-4 sm:h-5 text-primary-400 animate-pulse-slow" />
                <span className="text-zinc-400 dark:text-zinc-500 text-sm sm:text-base hidden sm:inline">
                  What needs to be done?
                </span>
                <span className="text-zinc-400 dark:text-zinc-500 text-sm sm:hidden">
                  Add a task...
                </span>
                <div className="ml-2 sm:ml-4 flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 hidden sm:flex">
                  <kbd className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">N</kbd>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">to add</span>
                </div>
              </div>
            )}

            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder=""
              disabled={isLoading}
              className={cn(
                'w-full px-4 sm:px-6 py-4 sm:py-5 text-base sm:text-lg font-medium rounded-xl',
                'bg-transparent text-zinc-900 dark:text-zinc-100',
                'placeholder:text-zinc-400 dark:placeholder:text-zinc-500',
                'transition-all duration-200',
                'focus:outline-none',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                // Letter spacing for premium feel
                'tracking-tight'
              )}
              aria-label="Task title"
              aria-describedby="character-counter"
            />

            {/* Success checkmark animation */}
            {showSuccess && (
              <div className="absolute right-6 top-1/2 -translate-y-1/2 animate-scale-in">
                <div className="p-2 rounded-full bg-success-100 dark:bg-success-900/30">
                  <svg
                    className="w-5 h-5 text-success-600 dark:text-success-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Action button - only show when there's input */}
            {title && !showSuccess && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 animate-fade-in">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isLoading}
                  disabled={isLoading || !title.trim() || isOverLimit}
                  leftIcon={!isLoading && <Plus className="w-4 h-4" />}
                  className="shadow-md hover:shadow-lg"
                >
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              </div>
            )}
          </div>

          {/* Bottom bar - character count and hints */}
          {(title || error) && (
            <div className="px-6 pb-3 pt-2 flex items-center justify-between animate-fade-in-up">
              {/* Character counter */}
              <span
                id="character-counter"
                className={cn(
                  'text-xs font-medium transition-colors duration-200',
                  getCounterColor()
                )}
              >
                {characterCount} / {MAX_CHARACTERS}
              </span>

              {/* Keyboard hint */}
              <div className="flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
                <span>Press</span>
                <kbd className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-zinc-600 dark:text-zinc-400">
                  Enter
                </kbd>
                <span>to add</span>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="px-6 pb-3 animate-fade-in-up">
              <div className="p-3 rounded-lg bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800">
                <p className="text-sm text-error-600 dark:text-error-400 font-medium">
                  {error}
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Helpful hint below the input - hide on mobile */}
      <div className="mt-4 hidden sm:flex items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 animate-fade-in animation-delay-200">
        <Command className="w-4 h-4" />
        <span>Press <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-xs">N</kbd> anywhere to add a new task</span>
      </div>
    </div>
  );
}

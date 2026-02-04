'use client'

/**
 * TaskEditInline Component
 * Inline editing mode for task titles with auto-save functionality
 * Includes smooth transitions and visual feedback
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskEditInlineProps {
  initialTitle: string;
  onSave: (title: string) => Promise<void>;
  onCancel: () => void;
}

const MAX_CHARACTERS = 200;

export function TaskEditInline({
  initialTitle,
  onSave,
  onCancel,
}: TaskEditInlineProps) {
  const [title, setTitle] = useState(initialTitle);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      setError('Title cannot be empty');
      return;
    }

    if (title.length > MAX_CHARACTERS) {
      setError(`Title must be ${MAX_CHARACTERS} characters or less`);
      return;
    }

    // No changes
    if (title.trim() === initialTitle.trim()) {
      onCancel();
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await onSave(title.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleBlur = () => {
    // Auto-save on blur if there are changes
    if (title.trim() !== initialTitle.trim() && title.trim()) {
      handleSave();
    }
  };

  const characterCount = title.length;
  const isOverLimit = characterCount > MAX_CHARACTERS;

  return (
    <div className="space-y-2 animate-fade-in">
      {/* Input field */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={isSaving}
          className={cn(
            'w-full px-3 py-2 text-lg font-medium rounded-md border-2',
            'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100',
            'transition-all duration-normal',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error || isOverLimit
              ? 'border-error-500 focus:ring-error-500'
              : 'border-primary-400 dark:border-primary-600'
          )}
          aria-label="Edit task title"
        />
      </div>

      {/* Character counter and buttons */}
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'text-xs font-medium transition-colors duration-normal',
            isOverLimit
              ? 'text-error-600 dark:text-error-400'
              : 'text-gray-500 dark:text-gray-400'
          )}
        >
          {characterCount} / {MAX_CHARACTERS}
        </span>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isSaving}
            leftIcon={<X className="w-4 h-4" />}
            className="hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isSaving}
            disabled={isSaving || !title.trim() || isOverLimit}
            leftIcon={!isSaving && <Check className="w-4 h-4" />}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-sm text-error-600 dark:text-error-400 animate-fade-in">
          {error}
        </p>
      )}

      {/* Helper text */}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Press Enter to save, Escape to cancel
      </p>
    </div>
  );
}

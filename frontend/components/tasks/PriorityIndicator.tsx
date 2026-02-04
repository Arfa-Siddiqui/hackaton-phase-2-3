'use client'

/**
 * PriorityIndicator Component
 * Premium colored dots to indicate task priority
 * Red (High), Yellow (Medium), Blue (Low)
 */

import { cn } from '@/lib/utils';
import type { TaskPriority } from '@/lib/types';

interface PriorityIndicatorProps {
  priority?: TaskPriority;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const priorityConfig = {
  high: {
    color: 'bg-error-500 dark:bg-error-400',
    ring: 'ring-error-500/20 dark:ring-error-400/20',
    label: 'High Priority',
    textColor: 'text-error-600 dark:text-error-400',
  },
  medium: {
    color: 'bg-warning-500 dark:bg-warning-400',
    ring: 'ring-warning-500/20 dark:ring-warning-400/20',
    label: 'Medium Priority',
    textColor: 'text-warning-600 dark:text-warning-400',
  },
  low: {
    color: 'bg-primary-500 dark:bg-primary-400',
    ring: 'ring-primary-500/20 dark:ring-primary-400/20',
    label: 'Low Priority',
    textColor: 'text-primary-600 dark:text-primary-400',
  },
};

const sizeConfig = {
  sm: 'w-2 h-2 ring-2',
  md: 'w-2.5 h-2.5 ring-2',
  lg: 'w-3 h-3 ring-3',
};

export function PriorityIndicator({
  priority,
  size = 'md',
  showLabel = false,
  className,
}: PriorityIndicatorProps) {
  // If no priority, don't render anything
  if (!priority) {
    return null;
  }

  const config = priorityConfig[priority];
  const sizeClass = sizeConfig[size];

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Colored dot with subtle ring */}
      <div
        className={cn(
          'rounded-full',
          config.color,
          config.ring,
          sizeClass,
          'transition-all duration-200',
          'hover:scale-110'
        )}
        aria-label={config.label}
        title={config.label}
      />

      {/* Optional label */}
      {showLabel && (
        <span
          className={cn(
            'text-xs font-medium',
            config.textColor
          )}
        >
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </span>
      )}
    </div>
  );
}

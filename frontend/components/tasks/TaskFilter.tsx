'use client'

/**
 * TaskFilter Component
 * Filter buttons with task count badges and smooth transitions
 * Allows users to view All, Active, or Completed tasks
 */

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export type FilterMode = 'all' | 'active' | 'completed';

interface TaskFilterProps {
  currentFilter: FilterMode;
  onFilterChange: (filter: FilterMode) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
}

export function TaskFilter({
  currentFilter,
  onFilterChange,
  counts,
}: TaskFilterProps) {
  const filters: Array<{
    id: FilterMode;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'active', label: 'Active', count: counts.active },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="tablist"
      aria-label="Task filters"
    >
      {filters.map((filter) => {
        const isActive = currentFilter === filter.id;

        return (
          <button
            key={filter.id}
            role="tab"
            aria-selected={isActive}
            aria-controls="task-list"
            onClick={() => onFilterChange(filter.id)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg',
              'text-sm font-medium transition-all duration-normal',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
              isActive
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {filter.label}

            {/* Count badge */}
            <Badge
              variant={isActive ? 'default' : 'default'}
              className={cn(
                'transition-colors duration-normal',
                isActive
                  ? 'bg-white/20 text-white border-white/30'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600'
              )}
            >
              {filter.count}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}

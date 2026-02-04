/**
 * Premium TaskCard Component
 * Silicon Valley style card with glassmorphism and micro-interactions
 * Provides visual feedback and smooth transitions
 */

import React from 'react';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  children: React.ReactNode;
  className?: string;
  isCompleted?: boolean;
  isDeleting?: boolean;
  onClick?: () => void;
}

export function TaskCard({
  children,
  className,
  isCompleted = false,
  isDeleting = false,
  onClick,
}: TaskCardProps) {
  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden',
        // Premium glassmorphism background
        'bg-white/90 dark:bg-zinc-900/90',
        'backdrop-blur-sm',
        // Border with subtle gradient
        'border border-zinc-200/50 dark:border-zinc-800/50',
        // Shadows for depth
        'shadow-sm',
        // Smooth transitions
        'transition-all duration-200 ease-out',
        // Premium hover effects
        'hover:shadow-lg hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50',
        'hover:-translate-y-1 hover:scale-[1.01]',
        'hover:border-zinc-300/50 dark:hover:border-zinc-700/50',
        // Completed state - subtle opacity reduction
        isCompleted && 'bg-zinc-50/80 dark:bg-zinc-800/60 opacity-75',
        // Deleting animation
        isDeleting && 'animate-slide-out-left',
        // Cursor
        onClick && 'cursor-pointer',
        // Border shine effect on hover
        'border-shine',
        className
      )}
      onClick={onClick}
    >
      {/* Card content with premium padding */}
      <div className="p-5 space-y-3">{children}</div>

      {/* Subtle accent line at bottom - only visible on hover */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 h-0.5',
          'bg-gradient-to-r from-transparent via-primary-500/50 to-transparent',
          'opacity-0 group-hover:opacity-100 transition-opacity duration-300'
        )}
      />

      {/* Completed indicator - premium accent */}
      {isCompleted && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-success-400 to-success-600 rounded-t-xl" />
      )}
    </div>
  );
}

export default TaskCard;

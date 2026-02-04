/**
 * TaskSkeleton Component
 * Loading placeholder matching TaskCard layout with shimmer animation
 */

import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

interface TaskSkeletonProps {
  count?: number;
  className?: string;
}

function TaskSkeletonCard() {
  return (
    <div
      className={cn(
        'rounded-xl overflow-hidden',
        'bg-white/90 dark:bg-zinc-900/90',
        'border border-zinc-200/50 dark:border-zinc-800/50',
        'shadow-sm p-5 space-y-3'
      )}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox placeholder */}
        <Skeleton variant="circular" width={20} height={20} className="flex-shrink-0 mt-0.5" />

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Title */}
          <Skeleton variant="text" width="75%" height={20} />
          {/* Description */}
          <Skeleton variant="text" width="90%" height={14} />
          {/* Date */}
          <Skeleton variant="text" width="40%" height={12} />
        </div>
      </div>
    </div>
  );
}

export function TaskSkeleton({ count = 6, className }: TaskSkeletonProps) {
  return (
    <div className={cn('space-y-8', className)}>
      {/* Input skeleton */}
      <Skeleton variant="rectangular" height={56} className="rounded-xl" />

      {/* Filter skeleton */}
      <div className="flex gap-2">
        <Skeleton variant="rectangular" width={60} height={36} className="rounded-lg" />
        <Skeleton variant="rectangular" width={70} height={36} className="rounded-lg" />
        <Skeleton variant="rectangular" width={90} height={36} className="rounded-lg" />
      </div>

      {/* Task cards grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
            className="animate-fade-in"
          >
            <TaskSkeletonCard />
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskSkeleton;

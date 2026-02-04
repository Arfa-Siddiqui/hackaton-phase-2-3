'use client'

/**
 * Enhanced TaskItem Component
 * Displays a single task with animated checkbox, hover effects, and inline editing
 */

import { useState } from 'react';
import { apiPut, apiDelete } from '@/lib/api-client';
import type { TaskItemProps } from '@/lib/types';
import { TaskCard } from './TaskCard';
import { TaskEditInline } from './TaskEditInline';
import { TaskDeleteConfirm } from './TaskDeleteConfirm';
import { PriorityIndicator } from './PriorityIndicator';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';
import { Edit2, Trash2, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleToggleComplete = async () => {
    setIsUpdating(true);
    try {
      await apiPut(`/api/tasks/${task.id}`, {
        completed: !task.completed,
      });
      await onUpdate(task.id, { completed: !task.completed });
    } catch {
      // Toggle failure - state will be reverted by parent
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    try {
      // Start delete animation
      setIsDeleting(true);

      // Wait for animation to complete
      await new Promise(resolve => setTimeout(resolve, 300));

      await apiDelete(`/api/tasks/${task.id}`);
      await onDelete(task.id);
    } catch {
      setIsDeleting(false);
    }
  };

  const handleUpdateTitle = async (newTitle: string) => {
    try {
      await apiPut(`/api/tasks/${task.id}`, {
        title: newTitle,
      });
      await onUpdate(task.id, { title: newTitle });
      setIsEditing(false);
    } catch (error) {
      throw error;
    }
  };

  return (
    <>
      <TaskCard
        isCompleted={task.completed}
        isDeleting={isDeleting}
      >
        <div
          className="group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="flex items-start gap-4">
            {/* Animated Checkbox */}
            <div className="flex-shrink-0 pt-0.5">
              <Checkbox
                checked={task.completed}
                onChange={handleToggleComplete}
                disabled={isUpdating}
                aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
              />
            </div>

            {/* Task Content */}
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <TaskEditInline
                  initialTitle={task.title}
                  onSave={handleUpdateTitle}
                  onCancel={() => setIsEditing(false)}
                />
              ) : (
                <>
                  {/* Title with priority indicator */}
                  <div className="flex items-start gap-2">
                    <h3
                      className={cn(
                        'flex-1 text-base font-semibold transition-all duration-200',
                        'tracking-tight leading-snug',
                        task.completed
                          ? 'text-zinc-500 dark:text-zinc-400 line-through opacity-60'
                          : 'text-zinc-900 dark:text-zinc-100'
                      )}
                    >
                      {task.title}
                    </h3>
                    <PriorityIndicator priority={task.priority} size="md" />
                  </div>

                  {task.description && (
                    <p
                      className={cn(
                        'mt-2 text-sm leading-relaxed transition-opacity duration-200',
                        task.completed
                          ? 'text-zinc-400 dark:text-zinc-500 opacity-50'
                          : 'text-zinc-600 dark:text-zinc-400'
                      )}
                    >
                      {task.description}
                    </p>
                  )}

                  {/* Metadata row with icon */}
                  <div className="mt-3 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(task.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {' at '}
                      {new Date(task.updated_at).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Premium action buttons - fade in on hover */}
            {!isEditing && (
              <div
                className={cn(
                  'flex-shrink-0 flex items-start gap-1 transition-all duration-200',
                  isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
                )}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  disabled={isUpdating}
                  aria-label="Edit task"
                  className="hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isUpdating}
                  aria-label="Delete task"
                  className="hover:bg-error-50 dark:hover:bg-error-900/20 hover:text-error-600 dark:hover:text-error-400"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </TaskCard>

      {/* Delete confirmation modal */}
      <TaskDeleteConfirm
        isOpen={showDeleteConfirm}
        taskTitle={task.title}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  );
}

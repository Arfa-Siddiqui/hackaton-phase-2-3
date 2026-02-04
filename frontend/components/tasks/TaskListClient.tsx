'use client'

/**
 * Enhanced TaskListClient Component
 * Manages task state, filtering, and displays premium UI
 * Features responsive grid layout and smooth animations
 */

import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api-client';
import type { Task, TaskUpdateRequest, TaskListResponse } from '@/lib/types';
import { TaskItem } from './TaskItem';
import { TaskInput } from './TaskInput';
import { TaskFilter, type FilterMode } from './TaskFilter';
import { TaskEmpty } from './TaskEmpty';
import { TaskSkeleton } from './TaskSkeleton';
import { ToastContainer, useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

export function TaskListClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const { toasts, showToast, removeToast } = useToast();

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await apiGet<TaskListResponse>('/api/tasks?limit=100');
      setTasks(Array.isArray(response.tasks) ? response.tasks : []);
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Failed to load tasks');
        setTasks([]);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  const handleTaskUpdate = async (taskId: string, data: TaskUpdateRequest) => {
    // Update local state - API call already made by TaskItem
    setTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, ...data, updated_at: new Date().toISOString() }
        : task
    ));
  };

  const handleTaskDelete = async (taskId: string) => {
    // Remove from local state - API call already made by TaskItem
    setTasks(prev => prev.filter(task => task.id !== taskId));
    showToast({ message: 'Task deleted successfully.', variant: 'success', duration: 3000 });
  };

  const handleTaskCreated = async () => {
    await fetchTasks(true);
    showToast({ message: 'Task added!', variant: 'success', duration: 3000 });
  };

  // Filter tasks based on selected mode (with safety check)
  const filteredTasks = Array.isArray(tasks) ? tasks.filter(task => {
    if (filterMode === 'completed') return task.completed;
    if (filterMode === 'active') return !task.completed;
    return true;
  }) : [];

  // Calculate counts for filter badges (with safety check)
  const counts = {
    all: Array.isArray(tasks) ? tasks.length : 0,
    active: Array.isArray(tasks) ? tasks.filter(t => !t.completed).length : 0,
    completed: Array.isArray(tasks) ? tasks.filter(t => t.completed).length : 0,
  };

  // Group tasks by status for smart sections
  const activeTasks = filteredTasks.filter(t => !t.completed);
  const completedTasks = filteredTasks.filter(t => t.completed);

  // Skeleton loading state
  if (isLoading) {
    return <TaskSkeleton count={6} />;
  }

  return (
    <div className="space-y-8">
      {/* Toast notifications */}
      <ToastContainer
        toasts={toasts.map(t => ({ ...t, onClose: () => removeToast(t.id) }))}
        position="top-right"
      />

      {/* Error message with premium styling */}
      {error && (
        <div className="rounded-xl bg-error-50 dark:bg-error-900/30 p-4 border border-error-200 dark:border-error-800 animate-fade-in">
          <p className="text-sm text-error-600 dark:text-error-400 font-medium">{error}</p>
        </div>
      )}

      {/* Task Input - Premium command bar style */}
      <div className="animate-fade-in-up">
        <TaskInput onTaskCreated={handleTaskCreated} />
      </div>

      {/* Filter controls */}
      <div className="animate-fade-in-up animation-delay-100">
        <TaskFilter
          currentFilter={filterMode}
          onFilterChange={setFilterMode}
          counts={counts}
        />
      </div>

      {/* Smart Grouped Task Lists with Premium Sections */}
      <div className="space-y-8 animate-fade-in animation-delay-200">
        {filteredTasks.length === 0 ? (
          <TaskEmpty filterMode={filterMode} />
        ) : (
          <>
            {/* Active Tasks Section */}
            {filterMode !== 'completed' && activeTasks.length > 0 && (
              <div className="space-y-4">
                {/* Section header with badge */}
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                    {filterMode === 'active' ? 'Active Tasks' : 'Today'}
                  </h2>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                    {activeTasks.length}
                  </span>
                </div>
                <div
                  id="active-task-list"
                  role="tabpanel"
                  className={cn(
                    'grid gap-4',
                    'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  )}
                >
                  {activeTasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="animate-fade-in-up"
                      style={{
                        animationDelay: `${Math.min(index * 50, 500)}ms`,
                        animationFillMode: 'both',
                      }}
                    >
                      <TaskItem
                        task={task}
                        onUpdate={handleTaskUpdate}
                        onDelete={handleTaskDelete}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Tasks Section */}
            {filterMode !== 'active' && completedTasks.length > 0 && (
              <div className="space-y-4">
                {/* Section header with badge */}
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                    Completed
                  </h2>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-300">
                    {completedTasks.length}
                  </span>
                </div>
                <div
                  id="completed-task-list"
                  role="tabpanel"
                  className={cn(
                    'grid gap-4',
                    'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  )}
                >
                  {completedTasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="animate-fade-in-up"
                      style={{
                        animationDelay: `${Math.min(index * 50, 500)}ms`,
                        animationFillMode: 'both',
                      }}
                    >
                      <TaskItem
                        task={task}
                        onUpdate={handleTaskUpdate}
                        onDelete={handleTaskDelete}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

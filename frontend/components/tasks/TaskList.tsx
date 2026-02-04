/**
 * TaskList Server Component
 * Fetches tasks from the backend and passes to client component
 */

import { apiGet } from '@/lib/api-client';
import type { TaskListResponse } from '@/lib/types';
import { TaskListClient } from './TaskListClient';

export async function TaskList() {
  try {
    // Fetch tasks from backend API
    // Note: This is a Server Component, but getAuthToken needs client-side access
    // In a real implementation, we'd use server-side session cookies
    // For now, we'll let the client component handle the fetching

    return <TaskListClient />;
  } catch (error) {
    // Handle error state
    return (
      <div className="text-center py-8">
        <p className="text-error">Failed to load tasks. Please try again.</p>
      </div>
    );
  }
}

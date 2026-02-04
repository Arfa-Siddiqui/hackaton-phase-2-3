'use client'

/**
 * Enhanced TaskDeleteConfirm Component
 * Confirmation modal with slide-in animation and task preview
 * Uses the Modal component for consistent styling
 */

import { useState } from 'react';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';
import type { TaskDeleteConfirmProps } from '@/lib/types';

export function TaskDeleteConfirm({
  isOpen,
  taskTitle,
  onConfirm,
  onCancel,
}: TaskDeleteConfirmProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
      onCancel(); // Close modal after successful delete
    } catch {
      // Delete failure handled by caller
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Delete Task"
      size="md"
      closeOnOverlayClick={!isDeleting}
      showCloseButton={!isDeleting}
    >
      <div className="space-y-4">
        {/* Warning icon */}
        <div className="flex justify-center">
          <div className="rounded-full bg-error-100 dark:bg-error-900/30 p-3 animate-scale-in">
            <AlertTriangle className="w-8 h-8 text-error-600 dark:text-error-400" />
          </div>
        </div>

        {/* Message */}
        <div className="text-center space-y-2">
          <p className="text-gray-700 dark:text-gray-300">
            Are you sure you want to delete this task?
          </p>

          {/* Task preview */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border-2 border-error-200 dark:border-error-800 animate-fade-in-up animation-delay-100">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
              {taskTitle}
            </p>
          </div>

          <p className="text-sm text-error-600 dark:text-error-400 font-medium">
            This action cannot be undone.
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <ModalFooter>
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={isDeleting}
        >
          Cancel
        </Button>

        <Button
          variant="danger"
          onClick={handleConfirm}
          isLoading={isDeleting}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete Task'}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

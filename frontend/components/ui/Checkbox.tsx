import React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
}

/**
 * Custom animated checkbox component
 * Features smooth check/uncheck animation
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    const hasError = Boolean(error);

    return (
      <div className="flex flex-col">
        <div className="flex items-start">
          <div className="relative flex items-center">
            <input
              ref={ref}
              type="checkbox"
              id={checkboxId}
              className={cn(
                "peer appearance-none h-5 w-5 rounded border-2 cursor-pointer",
                "transition-all duration-normal",
                "checked:bg-primary-600 checked:border-primary-600",
                "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                hasError
                  ? "border-error-500"
                  : "border-gray-300 dark:border-gray-600 hover:border-primary-500",
                className
              )}
              aria-invalid={hasError}
              aria-describedby={error ? `${checkboxId}-error` : undefined}
              {...props}
            />
            <Check
              className={cn(
                "absolute left-0.5 top-0.5 h-4 w-4 text-white pointer-events-none",
                "transition-all duration-fast",
                "opacity-0 scale-0 peer-checked:opacity-100 peer-checked:scale-100"
              )}
            />
          </div>
          {label && (
            <label
              htmlFor={checkboxId}
              className="ml-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none"
            >
              {label}
            </label>
          )}
        </div>
        {error && (
          <p
            id={`${checkboxId}-error`}
            className="mt-1.5 text-sm text-error-600 dark:text-error-400 animate-fade-in"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

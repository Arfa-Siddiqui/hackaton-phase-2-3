import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        success:
          "bg-success-100 text-success-700 border border-success-200 dark:bg-success-900/30 dark:text-success-400 dark:border-success-800",
        error:
          "bg-error-100 text-error-700 border border-error-200 dark:bg-error-900/30 dark:text-error-400 dark:border-error-800",
        warning:
          "bg-warning-100 text-warning-700 border border-warning-200 dark:bg-warning-900/30 dark:text-warning-400 dark:border-warning-800",
        info: "bg-info-100 text-info-700 border border-info-200 dark:bg-info-900/30 dark:text-info-400 dark:border-info-800",
        default:
          "bg-gray-100 text-gray-700 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
}

/**
 * Badge component for status indicators
 * Supports success, error, warning, info, and default variants
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, icon, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      >
        {icon && <span className="inline-flex">{icon}</span>}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

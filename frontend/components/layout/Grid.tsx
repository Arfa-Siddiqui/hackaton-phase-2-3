import React from "react";
import { cn } from "@/lib/utils";

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 6 | 12;
  gap?: "none" | "sm" | "md" | "lg";
  responsive?: boolean;
}

/**
 * Grid layout component with responsive breakpoints
 * Provides consistent grid layout with configurable columns and gaps
 */
export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  (
    { className, cols = 3, gap = "md", responsive = true, children, ...props },
    ref
  ) => {
    const gapClasses = {
      none: "gap-0",
      sm: "gap-2",
      md: "gap-4",
      lg: "gap-6",
    };

    const colClasses = responsive
      ? {
          1: "grid-cols-1",
          2: "grid-cols-1 sm:grid-cols-2",
          3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
          4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
          6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
          12: "grid-cols-4 sm:grid-cols-6 lg:grid-cols-12",
        }
      : {
          1: "grid-cols-1",
          2: "grid-cols-2",
          3: "grid-cols-3",
          4: "grid-cols-4",
          6: "grid-cols-6",
          12: "grid-cols-12",
        };

    return (
      <div
        ref={ref}
        className={cn("grid", colClasses[cols], gapClasses[gap], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Grid.displayName = "Grid";

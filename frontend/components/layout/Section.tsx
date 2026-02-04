import React from "react";
import { cn } from "@/lib/utils";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: "none" | "sm" | "md" | "lg" | "xl";
}

/**
 * Section component for vertical spacing
 * Provides consistent spacing between content sections
 */
export const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, spacing = "md", children, ...props }, ref) => {
    const spacingClasses = {
      none: "",
      sm: "py-8",
      md: "py-12",
      lg: "py-16",
      xl: "py-24",
    };

    return (
      <section
        ref={ref}
        className={cn(spacingClasses[spacing], className)}
        {...props}
      >
        {children}
      </section>
    );
  }
);

Section.displayName = "Section";

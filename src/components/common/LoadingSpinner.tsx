"use client";

import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "default" | "dots" | "pulse" | "bars";
  className?: string;
  text?: string;
}

const SKELETON_BAR_HEIGHTS = [
  42, 58, 50, 68, 62, 74, 48, 55, 66, 78, 60, 52, 70, 84, 72, 65, 76, 88, 79, 85,
];

export function LoadingSpinner({
  size = "md",
  variant = "default",
  className,
  text,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12",
  };

  const spinnerSize = sizeClasses[size];

  if (variant === "dots") {
    return (
      <div
        className={cn("flex items-center justify-center space-x-1", className)}
      >
        <div
          className={cn(
            "rounded-full bg-primary animate-bounce",
            size === "sm" ? "w-2 h-2" : size === "lg" ? "w-4 h-4" : "w-3 h-3"
          )}
          style={{ animationDelay: "0ms" }}
        />
        <div
          className={cn(
            "rounded-full bg-primary animate-bounce",
            size === "sm" ? "w-2 h-2" : size === "lg" ? "w-4 h-4" : "w-3 h-3"
          )}
          style={{ animationDelay: "150ms" }}
        />
        <div
          className={cn(
            "rounded-full bg-primary animate-bounce",
            size === "sm" ? "w-2 h-2" : size === "lg" ? "w-4 h-4" : "w-3 h-3"
          )}
          style={{ animationDelay: "300ms" }}
        />
        {text && (
          <span className="ml-2 text-sm text-muted-foreground">{text}</span>
        )}
      </div>
    );
  }

  if (variant === "pulse") {
    return (
      <div className={cn("flex items-center justify-center", className)}>
        <div
          className={cn("rounded-full bg-primary animate-pulse", spinnerSize)}
        />
        {text && (
          <span className="ml-2 text-sm text-muted-foreground">{text}</span>
        )}
      </div>
    );
  }

  if (variant === "bars") {
    return (
      <div
        className={cn("flex items-center justify-center space-x-1", className)}
      >
        {[0, 100, 200, 300, 400].map((delay, idx) => (
          <div
            key={delay}
            className={cn(
              "bg-primary animate-pulse",
              size === "sm"
                ? idx % 2 === 0
                  ? "w-1 h-3"
                  : "w-1 h-4"
                : size === "lg"
                ? idx === 3
                  ? "w-2 h-10"
                  : "w-2 h-6"
                : idx === 3
                ? "w-1.5 h-7"
                : "w-1.5 h-4"
            )}
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        {text && (
          <span className="ml-2 text-sm text-muted-foreground">{text}</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div
        className={cn(
          "animate-spin rounded-full border-2 border-primary border-t-transparent",
          spinnerSize
        )}
      />
      {text && (
        <span className="ml-2 text-sm text-muted-foreground">{text}</span>
      )}
    </div>
  );
}

export function PageLoading({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <LoadingSpinner size="lg" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse", className)}>
      <div className="bg-muted rounded-lg p-6 space-y-4">
        <div className="h-4 bg-muted-foreground/20 rounded w-1/4" />
        <div className="space-y-2">
          <div className="h-4 bg-muted-foreground/20 rounded" />
          <div className="h-4 bg-muted-foreground/20 rounded w-5/6" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 py-2 border-b border-border/40 last:border-b-0"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="h-4 w-5 rounded bg-muted" />
            <div className="h-7 w-7 rounded-full bg-muted flex-shrink-0" />
            <div className="space-y-1.5 flex-1 max-w-[160px]">
              <div className="h-3.5 rounded bg-muted w-24" />
              <div className="h-2.5 rounded bg-muted w-12" />
            </div>
          </div>
          <div className="h-3.5 w-16 rounded bg-muted" />
          <div className="h-3.5 w-12 rounded bg-muted" />
          <div className="h-3.5 w-20 rounded bg-muted hidden sm:block" />
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg border bg-card p-6 space-y-4 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-muted" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="h-3 w-14 rounded bg-muted" />
              </div>
            </div>
            <div className="h-5 w-16 rounded-full bg-muted" />
          </div>
          <div className="h-8 rounded bg-muted/70" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-10 rounded bg-muted/70" />
            <div className="h-10 rounded bg-muted/70" />
          </div>
          <div className="h-9 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 200 }: { height?: number }) {
  return (
    <div className="animate-pulse">
      <div className="mb-4 space-y-2">
        <div className="h-6 bg-muted rounded w-1/3" />
        <div className="h-4 bg-muted rounded w-1/4" />
      </div>
      <div
        className="bg-muted rounded-lg flex items-end justify-between px-4 pb-4 pt-8 space-x-2"
        style={{ height }}
      >
        {SKELETON_BAR_HEIGHTS.map((barHeight, i) => (
          <div
            key={i}
            className="bg-muted-foreground/30 rounded-t"
            style={{
              height: `${barHeight}%`,
              width: "8px",
            }}
          />
        ))}
      </div>
    </div>
  );
}

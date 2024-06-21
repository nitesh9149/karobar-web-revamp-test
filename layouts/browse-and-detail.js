import { cn } from "@/utils";
import { ErrorBoundary } from "@/components/error-boundary";

function BrowseAndDetailLayout({ className, children, ...props }) {
  return (
    <div className={cn("h-full flex", className)} {...props}>
      {children}
    </div>
  );
}

function BrowseView({ className, ...props }) {
  return (
    <div
      className={cn(
        "min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0",
        className
      )}
      {...props}
    />
  );
}

function DetailView({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1",
        className
      )}
      {...props}
    >
      <ErrorBoundary>{children}</ErrorBoundary>
    </div>
  );
}

export { BrowseView, DetailView, BrowseAndDetailLayout };

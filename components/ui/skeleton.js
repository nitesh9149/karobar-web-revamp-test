import { cn } from "@/utils";

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse bg-surface", className)}
      {...props}
    />
  );
}

export { Skeleton };

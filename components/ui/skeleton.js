import { cn } from "@/utils";

function Skeleton({ className, ...props }) {
  return (
<<<<<<< HEAD
    <div
      className={cn("animate-pulse bg-surface", className)}
      {...props}
    />
=======
    <div className={cn("animate-pulse bg-surface", className)} {...props} />
>>>>>>> 189d7a7ebc0d9bb60331861c7e9e7e52f147e589
  );
}

export { Skeleton };

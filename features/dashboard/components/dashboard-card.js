import { cn } from "@/utils";
import { Slot } from "@radix-ui/react-slot";

function DashboardCard({ className, ...props }) {
  return (
    <div className={cn("border-soft border rounded-5", className)} {...props} />
  );
}

function DashboardHeader({ asChild = false, className, ...props }) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      className={cn("px-4 py-5 flex items-center justify-between", className)}
      {...props}
    />
  );
}

function DashboardContent({ className, ...props }) {
  return <div className={cn("px-4", className)} {...props} />;
}

export { DashboardCard, DashboardHeader, DashboardContent };

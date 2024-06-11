import { cn } from "@/utils";
import { forwardRef } from "react";

const VirtualizedList = forwardRef(
  ({ children, isLoading, loader, virtualizer, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "min-h-0 mr-1 overflow-y-auto scrollbar-thin flex-grow",
          className
        )}
        {...props}
      >
        {isLoading ? (
          loader
        ) : (
          <div
            className="relative w-full"
            style={{ height: `${virtualizer.getTotalSize()}px` }}
          >
            <div
              className="absolute top-0 left-0 w-full"
              style={{
                transform: `translateY(${
                  virtualizer.getVirtualItems()[0]?.start ?? 0
                }px)`,
              }}
            >
              {children}
            </div>
          </div>
        )}
      </div>
    );
  }
);

VirtualizedList.displayName = "VirtualizedList";

export { VirtualizedList };

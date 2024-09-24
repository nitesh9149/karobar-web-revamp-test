import { forwardRef } from "react";

const VirtualizedList = forwardRef(
  (
    { empty, children, isLoading, loader, virtualizer, className, ...props },
    ref
  ) => {
    const items = virtualizer.getVirtualItems();
    return (
      <div ref={ref} className={className} {...props}>
        {isLoading ? (
          loader
        ) : items.length > 0 ? (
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
        ) : (
          empty
        )}
      </div>
    );
  }
);

VirtualizedList.displayName = "VirtualizedList";

export { VirtualizedList };

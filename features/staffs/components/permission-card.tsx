import { cn } from "@/utils";
import React from "react";

function PermissionCardForThreeColLayout({
  index,
  count,
  children,
}: {
  count: number;
  index: number;
  children: React.ReactNode;
}) {
  const isInMiddle = index % 3 === 1;
  const lastTwoIndexes = [count - 1, count - 2];
  const isOneOfLastTwoIndex = lastTwoIndexes.includes(index);

  return (
    <div
      className={cn(
        "border-b py-3 px-4 border-soft lg:py-6 lg:px-8",
        isInMiddle && "border-l border-r",
        isOneOfLastTwoIndex && "border-b-0",
      )}
    >
      {children}
    </div>
  );
}

export default PermissionCardForThreeColLayout;

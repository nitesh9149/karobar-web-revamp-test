import React from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { BodyMd, BodySm } from "@/components/ui/typography";
export function CategoryCard({ id }) {
  const segment = useSelectedLayoutSegment();
  const active = +segment === id;
  return (
    <li className="flex flex-col">
      <Link
        href={`/inventory/categories/${id}`}
        className={cn(
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd weight={active ? "600" : "400"}>General</BodyMd>
          <BodySm>15 Items</BodySm>
        </div>
      </Link>
    </li>
  );
}
export function CategoryList({ children }) {
  return (
    <ul className="mr-1 min-h-0 overflow-y-scroll scrollbar-medium flex-1">
      {children}
    </ul>
  );
}

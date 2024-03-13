import React from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { BrowseCard } from "@/components/browse-card";
export function CategoryCard({ id }) {
  const segment = useSelectedLayoutSegment();
  const active = +segment === id;
  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/inventory/categories/${id}`}>
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd weight={active ? "600" : "400"}>General</BodyMd>
          <BodySm>15 Items</BodySm>
        </div>
      </BrowseCard>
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

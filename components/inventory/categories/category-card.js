import React, { useEffect, useRef } from "react";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { BrowseCard } from "@/components/browse-card";
import { useRouter } from "next/router";
import { useInView } from "react-intersection-observer";
import { cn } from "@/utils";

export function CategoryCard({ idx, name, totalItems }) {
  const router = useRouter();
  const active = router.query.id == idx;
  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/inventory/categories/${idx}`}>
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd
            className={cn(
              "break-all",
              active ? "font-semibold" : "font-normal"
            )}
          >
            {name}
          </BodyMd>
          <BodySm>{totalItems} Items</BodySm>
        </div>
      </BrowseCard>
    </li>
  );
}
export function CategoryList({ children, hasNextPage, fetchNextPage }) {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });
  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);
  return (
    <ul
      ref={containerRef}
      className="mr-1 min-h-0 overflow-y-scroll scrollbar-thin flex-1"
    >
      {children}
      <div ref={ref} />
    </ul>
  );
}

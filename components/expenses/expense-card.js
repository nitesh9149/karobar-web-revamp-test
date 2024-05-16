import React, { useEffect, useRef } from "react";
import { BodyMd, BodySm } from "../ui/typography";
import { cn, formatNumber } from "@/utils";
import Link from "next/link";
import { useRouter } from "next/router";
import { useInView } from "react-intersection-observer";

export function ExpenseCard({ idx, name, totalAmount }) {
  const router = useRouter();
  const active = router.query.id == idx;
  return (
    <li className="flex flex-col">
      <Link
        href={`/expenses/${idx}`}
        className={cn(
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd weight={active ? "600" : "400"}>{name}</BodyMd>
          <BodySm>Rs. {formatNumber(totalAmount)}</BodySm>
        </div>
      </Link>
    </li>
  );
}

const ExpenseList = ({ children, hasNextPage, fetchNextPage }) => {
  const containerRef = useRef();
  const { ref, inView } = useInView({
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
};
export { ExpenseList };

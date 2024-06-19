import React, { useEffect, useRef } from "react";
import { BodyMd, BodySm } from "../ui/typography";
import { formatNumber } from "@/utils";
import { useRouter } from "next/router";
import { useInView } from "react-intersection-observer";
import { BrowseCard } from "../browse-card";

export function IncomeExpenseCard({ idx, name, totalAmount, type = "expense" }) {
  const router = useRouter();
  const active = router.query.id == idx;
  return (
    <li className="flex flex-col">
      <BrowseCard href={`/${type}/${idx}`} active={active}>
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd className={active ? "font-semibold" : "font-normal"}>
            {name}
          </BodyMd>
          <BodySm>Rs. {formatNumber(totalAmount)}</BodySm>
        </div>
      </BrowseCard>
    </li>
  );
}

const IncomeExpenseList = ({ children, hasNextPage, fetchNextPage }) => {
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
};
export { IncomeExpenseList };

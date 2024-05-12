import React, { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { BodyMd, BodySm } from "../ui/typography";
import { BrowseCard } from "../browse-card";
import { useRouter } from "next/router";
import { cn, getFirstLetterOfEveryWord, stripSignFromNumber } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "../ui/skeleton";
import { useInView } from "react-intersection-observer";

function PartiesList({ children, hasNextPage, fetchNextPage }) {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    // rootMargin: "0px 0px 100px 0px",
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
      className="mr-1 min-h-0 overflow-y-auto scrollbar-thin flex-1"
    >
      {children}
      <div ref={ref} />
    </ul>
  );
}

function PartiesCard({ idx, name, image, balance, phoneNumber }) {
  const { query } = useRouter();
  const active = query.id === idx;

  const currencyFormatter = useCurrencyPositionFormatter();
  const balanceType =
    balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";

  const balanceClassName =
    balanceType === "settled"
      ? "text-default"
      : balanceType === "give"
      ? "text-error-hover"
      : "text-primary-hover";

  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/parties/${idx}`}>
        <div className="flex gap-3">
          <Avatar size="2">
            <AvatarImage src={image} alt={`Avatar for ${name}`} />
            <AvatarFallback>{getFirstLetterOfEveryWord(name)}</AvatarFallback>
          </Avatar>

          <div className="flex flex-col flex-grow gap-0.5">
            <BodyMd className={cn(active ? "font-semibold" : "font-normal")}>
              {name}
            </BodyMd>

            <BodySm>{phoneNumber || "---"}</BodySm>
          </div>
          <div className="flex text-right flex-col gap-0.5">
            <BodyMd className={cn("font-medium", balanceClassName)}>
              {currencyFormatter(stripSignFromNumber(balance))}
            </BodyMd>
            <BodySm>
              {balanceType === "settled"
                ? "Settled"
                : balanceType === "give"
                ? "To Give"
                : balanceType === "recieve"
                ? "To Recieve"
                : null}
            </BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}

function PartiesCardSkeleton() {
  return [...Array(10).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <Skeleton className="rounded-3 w-12 h-12" />
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-2.5 rounded-5" />
          <Skeleton className="h-2.5 rounded-5" />
        </div>
      </div>
    </div>
  ));
}

export { PartiesList, PartiesCard, PartiesCardSkeleton };

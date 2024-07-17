import React from "react";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useRouter } from "next/router";
import { cn, getFirstCharUpperCase } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "@/components/ui/skeleton";
import Avatar from "@/components/avatar";
import { BrowseCard } from "@/components/browse-card";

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
        <div className="flex items-start gap-3">
          <Avatar
            size="2"
            src={image}
            alt={`Avatar for ${name}`}
            className="flex-shrink-0"
            fallback={getFirstCharUpperCase(name)}
          />

          <div className="flex flex-col flex-grow gap-0.5">
            <BodyMd
              className={cn(
                "line-clamp-2",
                active ? "font-semibold" : "font-normal"
              )}
            >
              {name}
            </BodyMd>

            <BodySm>{phoneNumber || "---"}</BodySm>
          </div>
          <div className="flex-shrink-0 flex text-right flex-col gap-0.5">
            <BodyMd className={cn("font-medium", balanceClassName)}>
              {currencyFormatter(Math.abs(balance))}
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

function PartiesCardSkeleton({ n = 10 }) {
  return [...Array(n).keys()].map((id) => (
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

export { PartiesCard, PartiesCardSkeleton };

import { ChevronRight } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import Link from "next/link";
import React from "react";
import { useTranslation } from "next-i18next";

function InsightList({ style, isPlaceholderData, ...props }) {
  return (
    <ul
      style={{
        opacity: isPlaceholderData ? "0.6" : "1",
        ...style,
      }}
      {...props}
    />
  );
}

const InsightItem = React.forwardRef(
  (
    {
      totalTransactions,
      name,
      totalAmount,
      children,
      type,
      totalQuantity,
      primaryUnit,
    },
    ref,
  ) => {
    const numberFormatter = useNumberFormatter();
    const currencyPositionFormatter = useCurrencyPositionFormatter();

    return (
      <li ref={ref} className="py-4 flex gap-x-3">
        {children}
        <div className="flex-grow flex flex-col gap-1">
          <BodyMd as="h3" className="font-medium">
            {name}
          </BodyMd>

          <BodySm>
            {numberFormatter(totalQuantity || totalTransactions)}{" "}
            {totalQuantity
              ? `${primaryUnit || "units"} ${
                  type === "purchase"
                    ? "purchased"
                    : type === "sale"
                      ? "sold"
                      : ""
                }`
              : totalTransactions > 1
                ? type === "purchase"
                  ? "purchases"
                  : type === "sale"
                    ? "sales"
                    : "transactions"
                : type === "purchase"
                  ? "purchase"
                  : type === "sale"
                    ? "sale"
                    : "transaction"}
          </BodySm>
        </div>

        <BodyMd as="span" className="flex-shrink-0 font-semibold">
          {currencyPositionFormatter(totalAmount)}
        </BodyMd>
      </li>
    );
  },
);

InsightItem.displayName = "InsightItem";

function InsightItemSkeleton({ rows = 10 }) {
  return [...Array(rows).keys()].map((id) => (
    <li key={id} className="py-4 flex gap-x-3">
      <Skeleton className="w-12 h-12 rounded-full" />

      <div className="flex-grow flex flex-col gap-1">
        <Skeleton className="h-2.5 rounded-3" />
        <Skeleton className="h-2.5 rounded-3" />
        <Skeleton className="h-2.5 w-2/3 rounded-3" />
      </div>
    </li>
  ));
}

function InsightLink({ href, label }) {
  const { t } = useTranslation();
  return (
    <Link
      href={href}
      className={buttonVariants({
        intent: "plain",
        className: "!px-0",
      })}
    >
      <span>{t(label)}</span>
      <span>
        <ChevronRight />
      </span>
    </Link>
  );
}

export { InsightList, InsightLink, InsightItem, InsightItemSkeleton };

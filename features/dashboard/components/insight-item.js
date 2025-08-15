import { ChevronRight } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import Link from "next/link";
import React, { Fragment } from "react";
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
    const currencyPositionFormatter = useCurrencyPositionFormatter();

    return (
      <li ref={ref} className="py-4 flex gap-x-3">
        {children}
        <div className="flex-grow flex flex-col gap-1">
          <BodyMd as="h3" className="font-medium">
            {name}
          </BodyMd>

          <TotalQuantity
            type={type}
            primaryUnit={primaryUnit}
            totalQuantity={totalQuantity}
          />
          <TotalTransactions
            type={type}
            totalTransactions={totalTransactions}
          />
        </div>

        <BodyMd as="span" className="flex-shrink-0 font-semibold">
          {currencyPositionFormatter(totalAmount)}
        </BodyMd>
      </li>
    );
  },
);

function TotalTransactions({ type, totalTransactions }) {
  const { t } = useTranslation();
  const numberFormatter = useNumberFormatter();
  const isPurchase = type === "purchase";
  const isSale = type === "sale";

  let key = "";

  console.log({ totalTransactions, type });

  if (totalTransactions > 1) {
    if (isPurchase) {
      key = "purchasesFill";
    } else if (isSale) {
      key = "salesFill";
    } else {
      key = "transactionsFill";
    }
  } else {
    if (isPurchase) {
      key = "purchaseFill";
    } else if (isSale) {
      key = "saleFill";
    } else {
      key = "transactionFill";
    }
  }

  if (!totalTransactions) return;

  return <BodySm>{t(key, { num: numberFormatter(totalTransactions) })}</BodySm>;
}

function TotalQuantity({ type, primaryUnit, totalQuantity }) {
  const { t } = useTranslation();
  const numberFormatter = useNumberFormatter();

  let key = "";

  if (type === "purchase") {
    key = "unitPurchasedFill";
  } else if (type === "sale") {
    key = "unitSoldFill";
  }

  if (!totalQuantity) return;

  return (
    <BodySm>
      {t(key, {
        unit: primaryUnit || t("units"),
        num: numberFormatter(totalQuantity),
      })}
    </BodySm>
  );
}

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

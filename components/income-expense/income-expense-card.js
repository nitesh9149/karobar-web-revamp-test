import React, { useEffect, useRef } from "react";
import { BodyMd, BodySm } from "../ui/typography";
import { useRouter } from "next/router";
import { BrowseCard } from "../browse-card";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

export function IncomeExpenseCard({
  idx,
  name,
  totalAmount,
  type = "expense",
}) {
  const router = useRouter();
  const active = router.query.id == idx;
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <li className="flex flex-col">
      <BrowseCard href={`/${type}/${idx}`} active={active}>
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd className={active ? "font-semibold" : "font-normal"}>
            {name}
          </BodyMd>
          <BodySm>{currencyFormatter(totalAmount)}</BodySm>
        </div>
      </BrowseCard>
    </li>
  );
}

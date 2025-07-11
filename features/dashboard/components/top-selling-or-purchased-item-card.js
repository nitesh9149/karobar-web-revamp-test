import React from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { HeadingMd } from "@/components/ui/typography";
import { InsightItem, InsightItemSkeleton, InsightList } from "./insight-item";
import Avatar from "@/components/avatar";
import { getInitialsOfFirstTwoWords } from "@/utils";
import { DURATION_TITLE_MAPPING } from "./insights-page-actions";
import { useItemsBreakDown } from "../queries-mutations";
import { useTranslation } from "next-i18next";

function TopSellingOrPurchasedItemCard({ type, title, duration, children }) {
  const { t } = useTranslation();
  const {
    data: topItems,
    isLoading,
    isPlaceholderData,
  } = useItemsBreakDown({
    type,
    duration,
  });

  return isLoading || topItems?.length > 0 ? (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t(title)} ({t(DURATION_TITLE_MAPPING[duration])})
        </HeadingMd>
      </DashboardHeader>
      <DashboardContent>
        <InsightList isPlaceholderData={isPlaceholderData}>
          {isLoading ? (
            <InsightItemSkeleton />
          ) : (
            topItems.map(
              ({
                item_image,
                primary_unit_title,
                name,
                total_quantity,
                total_amount,
                idx,
              }) => (
                <InsightItem
                  key={idx}
                  name={name}
                  type={type}
                  totalAmount={total_amount}
                  totalQuantity={total_quantity}
                  primaryUnit={primary_unit_title}
                >
                  <Avatar
                    size="2"
                    src={item_image}
                    alt={name}
                    className="rounded-full"
                    fallback={getInitialsOfFirstTwoWords(name)}
                  />
                </InsightItem>
              ),
            )
          )}
        </InsightList>

        {topItems?.length === 5 ? children : null}
      </DashboardContent>
    </DashboardCard>
  ) : null;
}

export { TopSellingOrPurchasedItemCard };

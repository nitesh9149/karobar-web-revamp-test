import { ButtonLink } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingMd,
} from "@/components/ui/typography";
import { FriendsJoinedTable } from "./friends-joined-table";
import { PlanPurchasedTable } from "./plan-purchased-table";
import {
  FriendsJoinedCard,
  PlanPurchasedCard,
  TotalEarningsCard,
} from "./rewards-earned-card";
import { useInfiniteReferAndEarnEarnings } from "../queries-mutations";
import { useState } from "react";
import { useTranslation } from "@/lib/next-i18next";

function RewardsEarnedSection({
  totalEarnings,
  friendsJoined,
  upgradedUsers,
  planPurchased,
  isLoading,
}) {
  const [currentTab, setCurrentTab] = useState("coin");
  const [currentPage, setCurrentPage] = useState(1);
  const {
    data,
    isLoading: isLoadingEarnings,
    isFetchingNextPage,
  } = useInfiniteReferAndEarnEarnings({
    earning_type: currentTab,
    page_size: 5,
    page: currentPage,
  });

  const earningsCount = data?.pages?.[0]?.count ?? 0;
  const pageSize = 5;
  const totalPages = Math.ceil(earningsCount / pageSize);
  const earningsList = data?.pages.flatMap((page) => page.results);

  const isInitialFetch =
    currentTab === "coin" && !isLoadingEarnings && !earningsList.length;

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const { t } = useTranslation();
  return (
    <section className="background-bg border border-soft rounded-5 p-6 mb-6">
      <header className="flex flex-wrap gap-2 justify-between items-center mb-6">
        <HeadingMd>{t("myReferrals")}</HeadingMd>
        {/* <ButtonLink
          href="/refer-and-win/withdrawal-history"
          className="p-0"
          intent="plain"
        >
          View Withdrawal History
        </ButtonLink> */}
      </header>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
        <FriendsJoinedCard
          friendsJoined={friendsJoined}
          isLoading={isLoading}
        />
        <TotalEarningsCard
          totalEarnings={totalEarnings}
          isLoading={isLoading}
        />
        <PlanPurchasedCard
          planPurchased={planPurchased}
          isLoading={isLoading}
        />
        {/* <WithdrawalAmountCard
          withdrawalAmount={withdrawalAmount}
          isLoading={isLoading}
        /> */}
      </div>
      {!isInitialFetch && (
        <Tabs
          value={currentTab}
          onValueChange={(tab) => {
            setCurrentTab(tab);
            setCurrentPage(1);
          }}
          className="mt-6"
        >
          <TabsList aria-label="Reminders Tab">
            <TabsTrigger value="coin">
              {t("joined")} ({friendsJoined || 0})
            </TabsTrigger>
            <TabsTrigger value="subscription">
              {t("purchased")} ({upgradedUsers || 0})
            </TabsTrigger>
          </TabsList>
          <div className="mt-6">
            <TabsContent value="coin">
              <FriendsJoinedTable
                friendsJoined={earningsList}
                isLoading={isLoadingEarnings}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                isFetching={isFetchingNextPage}
              />
            </TabsContent>
            <TabsContent value="subscription">
              {earningsList?.length ? (
                <PlanPurchasedTable
                  planPurchased={earningsList}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  isFetching={isFetchingNextPage}
                />
              ) : (
                <EmptyReferralsState />
              )}
            </TabsContent>
          </div>
        </Tabs>
      )}
    </section>
  );
}
function EmptyReferralsState() {
  const { t } = useTranslation();
  return (
    <div className="h-[304px] flex items-center justify-center flex-col gap-2 text-center">
      <EmptyReferralsIcon />
      <HeadingMd className="pt-1">{t("noReferralsYet")}</HeadingMd>
      <BodyMd className="text-default-secondary">
        {t("noReferralsYetDescription")}
      </BodyMd>
    </div>
  );
}
function EmptyReferralsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100"
      height="100"
      fill="none"
      viewBox="0 0 100 100"
    >
      <path
        fill="currentColor"
        fillOpacity="0.11"
        d="M50 49.375c9.09 0 16.458-7.369 16.458-16.458 0-9.09-7.368-16.459-16.458-16.459-9.09 0-16.458 7.369-16.458 16.459S40.91 49.375 50 49.375zM62.5 58.125h-25c-6.042 0-11.042 5-11.042 11.042v26.041C33.75 97.5 41.667 98.542 50 98.542c8.333 0 16.25-1.25 23.542-3.334V69.167c0-6.042-5-11.042-11.042-11.042zM75.417 1.25c-7.5 0-13.959 5.208-15.834 12.083 7.292 3.542 12.292 11.042 12.292 19.584v.833c1.25.208 2.292.417 3.75.417 9.167 0 16.458-7.292 16.458-16.459 0-9.166-7.708-16.458-16.666-16.458z"
      ></path>
      <path
        fill="currentColor"
        fillOpacity="0.11"
        d="M87.917 42.917H69.375c-2.292 4.375-6.042 7.916-10.625 10h3.75c8.958 0 16.458 7.291 16.458 16.458V83.75c7.084-.208 13.75-1.458 20-3.333V53.958c0-6.041-5-11.041-11.041-11.041zM28.333 33.75v-.833c0-8.542 5-16.042 12.292-19.584C38.75 6.25 32.292 1.25 24.792 1.25c-9.167 0-16.459 7.292-16.459 16.458 0 9.167 7.292 16.459 16.459 16.459 1.041 0 2.291-.209 3.541-.417zm-7.291 35.417c0-8.959 7.291-16.459 16.458-16.459h3.958c-4.583-2.083-8.333-5.625-10.625-10h-18.75c-6.041 0-11.041 5-11.041 11.042v26.042c6.25 1.875 13.125 3.125 20 3.333V69.167z"
      ></path>
    </svg>
  );
}
export { RewardsEarnedSection };

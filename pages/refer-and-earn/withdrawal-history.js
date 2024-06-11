import { EmptyResultState } from "@/components/empty-result-state";
import { WithdrawalActions } from "@/components/refer-and-earn/withdrawal-actions";
import { WithdrawalHistoryTable } from "@/components/refer-and-earn/withdrawal-history-table";
import { GoBackButton } from "@/components/ui/go-back-button";
import { Page, PageHeader } from "@/components/ui/page";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useWithdrawalHistory } from "@/query-mutations/refer-and-earn";
import { useState } from "react";

export default function WithdrawalHistoryPage() {
  const [selectedSortBy, setSelectedSortBy] = useState("-created_on");
  const { data, isLoading } = useWithdrawalHistory({
    ordering: selectedSortBy,
  });
  return (
    <Page>
      <header>
        <div className="gap-x-3 gap-y-3 flex items-center justify-between flex-wrap">
          <div className="gap-x-3 flex items-center">
            <GoBackButton />
            <HeadingLg>Withdrawal History</HeadingLg>
          </div>
          <WithdrawalActions
            selectedSortBy={selectedSortBy}
            setSelectedSortBy={setSelectedSortBy}
          />
        </div>
      </header>
      <div className="mt-6">
        {isLoading || data?.length ? (
          <WithdrawalHistoryTable withdrawalList={data} isLoading={isLoading} />
        ) : (
          <EmptyWithdrawal />
        )}
      </div>
    </Page>
  );
}
function EmptyWithdrawal() {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <EmptyResultState
        imageSrc="/img/empty-withdrawal.png"
        title="No Withdrawal History "
        description="Expand your reach and increase your earnings with our referral program"
      />
    </div>
  );
}
DashboardLayoutWrapper(WithdrawalHistoryPage);

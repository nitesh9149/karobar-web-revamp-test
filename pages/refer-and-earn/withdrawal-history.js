import { EmptyResultState } from "@/components/empty-result-state";
import { WithdrawalActions } from "@/features/refer-and-earn/components/withdrawal-actions";
import { WithdrawalHistoryTable } from "@/features/refer-and-earn/components/withdrawal-history-table";
import { GoBackButton } from "@/components/ui/go-back-button";
import { Page, PageHeader } from "@/components/ui/page";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useWithdrawalHistory } from "@/features/refer-and-earn/queries-mutations";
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
        description="Earn money from each successful referrals and withdraw them easily"
      />
    </div>
  );
}
DashboardLayoutWrapper(WithdrawalHistoryPage);

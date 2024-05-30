import { EmptyResultState } from "@/components/empty-result-state";
import { WithdrawalActions } from "@/components/refer-and-earn/withdrawal-actions";
import { WithdrawalHistoryTable } from "@/components/refer-and-earn/withdrawal-history-table";
import { Page, PageHeader } from "@/components/ui/page";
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
      <PageHeader back title="Withdrawal History">
        <WithdrawalActions
          selectedSortBy={selectedSortBy}
          setSelectedSortBy={setSelectedSortBy}
        />
      </PageHeader>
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

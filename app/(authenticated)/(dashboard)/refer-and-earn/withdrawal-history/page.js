import { EmptyResultState } from "@/components/empty-result-state";
import { WithdrawalActions } from "@/components/refer-and-earn/withdrawal-actions";
import { WithdrawalHistoryTable } from "@/components/refer-and-earn/withdrawal-history-table";
import { Page, PageHeader } from "@/components/ui/page";

export default function WithdrawalHistoryPage() {
  return (
    <Page>
      <PageHeader back title="Withdrawal History">
        <WithdrawalActions />
      </PageHeader>
      <div className="mt-6">
        <WithdrawalHistoryTable />
        {/* <EmptyWithdrawal /> */}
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

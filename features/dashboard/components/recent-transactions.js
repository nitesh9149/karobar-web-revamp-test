import { ButtonLink } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { HeadingMd } from "@/components/ui/typography";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { DashboardCard, DashboardHeader } from "./dashboard-card";
import { ChevronRight } from "@/components/icons";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { TransactionRow } from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { useTranslation } from "next-i18next";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

function RecentTransactions() {
  const { t } = useTranslation();
  const { data, isLoading } = useInfiniteTransactions({
    exclude_party_opening_balance: true,
    type: [
      TRANSACTION_TYPE.sale,
      TRANSACTION_TYPE.saleReturn,
      TRANSACTION_TYPE.purchase,
      TRANSACTION_TYPE.purchaseReturn,
      TRANSACTION_TYPE.quotation,
      TRANSACTION_TYPE.deliveryNote,
      TRANSACTION_TYPE.salesOrder,
      TRANSACTION_TYPE.purchaseOrder,
      TRANSACTION_TYPE.income,
      TRANSACTION_TYPE.expense,
      TRANSACTION_TYPE.paymentIn,
      TRANSACTION_TYPE.paymentOut,
    ],
  });

  const { data: paymentMethods } = usePaymentAccounts();
  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  return !isLoading && transactions?.length === 0 ? null : (
    <div className="space-y-6 ">
      <DashboardCard>
        <DashboardHeader>
          <HeadingMd>{t("recentTransaction")}</HeadingMd>
        </DashboardHeader>
        <Table containerClassName="rounded-none border-0 rounded-br-5 rounded-bl-5 ">
          <TableHeader>
            <TableRow>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("total")} </TableHead>
              <TableHead>{t("recSlashPaid")}</TableHead>
              <TableHead>{t("balance")} </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableSkeleton col={6} />
            ) : (
              transactions.map((transaction) => (
                <TransactionRow
                  key={transaction.idx}
                  transaction={transaction}
                  paymentMethods={paymentMethods}
                />
              ))
            )}
          </TableBody>
        </Table>

        <div className="border-t border-disabled p-4">
          <ButtonLink
            intent="plain"
            className="px-0 py-0"
            iconEnd={ChevronRight}
            href="/reports/all-transactions"
          >
            {t("viewAllTransactions")}
          </ButtonLink>
        </div>
      </DashboardCard>
    </div>
  );
}

export { RecentTransactions };

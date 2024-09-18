import { ButtonLink } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { HeadingMd } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT, TRANSACTION_TYPE } from "@/data/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { DashboardCard, DashboardHeader } from "./dashboard-card";
import { ChevronRight } from "@/components/icons";
import { DateTooltip } from "@/components/date-tooltip";
import { TextHoverCard } from "@/components/hover-cards";
import TransactionRowWrapper from "@/components/transaction-row-wrapper";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

function RecentTransactions() {
  const {
    sale,
    saleReturn,
    purchase,
    purchaseReturn,
    quotation,
    income,
    expense,
    paymentIn,
    paymentOut,
  } = TRANSACTION_TYPE;

  const { data, isLoading } = useInfiniteTransactions({
    type: [
      sale,
      saleReturn,
      purchase,
      purchaseReturn,
      quotation,
      income,
      expense,
      paymentIn,
      paymentOut,
    ],
  });

  const { data: paymentMethods } = usePaymentAccounts();

  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  return !isLoading && transactions?.length === 0 ? null : (
    <div className="space-y-6 ">
      <DashboardCard>
        <DashboardHeader>
          <HeadingMd>Recent Transaction</HeadingMd>
        </DashboardHeader>
        <Table containerClassName="rounded-none border-0 rounded-br-5 rounded-bl-5 ">
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Transaction Type</TableHead>
              <TableHead>Party Name</TableHead>
              <TableHead>Total Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={4} />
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
            href="/transactions"
          >
            View all Transactions
          </ButtonLink>
        </div>
      </DashboardCard>
    </div>
  );
}

const TransactionRow = ({ transaction, paymentMethods }) => {
  const currencyPositionFormatter = useCurrencyPositionFormatter({});
  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell>
        <DateTooltip date={transaction.date} />
      </TableCell>
      <TableCell>{transaction.type_name}</TableCell>
      <TableCell>
        {transaction.party_details?.name ? (
          <TextHoverCard text={transaction.party_details.name} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>

      <TableCell>
        {currencyPositionFormatter(transaction.total_amount ?? 0)}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { RecentTransactions };

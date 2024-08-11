import { Button } from "@/components/ui/button";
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
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { DashboardCard, DashboardHeader } from "./dashboard-card";

function RecentTransactions() {
  const dateFormatter = useDateFormatter();
  const { data, isLoading } = useInfiniteTransactions();
  const currencyPositionFormatter = useCurrencyPositionFormatter({});

  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  return !isLoading && transactions?.length === 0 ? null : (
    <div className="space-y-6 ">
      <DashboardCard>
        <DashboardHeader>
          <HeadingMd>Recent Transaction</HeadingMd>
          <Button size="2" iconEnd={OpenInNewIcon} intent="outline">
            View all transactions
          </Button>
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
                <TableRow key={transaction.idx}>
                  <TableCell>{dateFormatter(transaction.date)}</TableCell>
                  <TableCell>{transaction.type_name}</TableCell>
                  <TableCell>
                    {transaction.party_details?.name ?? TABLE_FALLBACK_TEXT}
                  </TableCell>

                  <TableCell>
                    {currencyPositionFormatter(transaction.total_amount ?? 0)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DashboardCard>
    </div>
  );
}

export { RecentTransactions };

function OpenInNewIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_7131_7925"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_7131_7925)">
        <path
          fill="currentColor"
          d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h4c.19 0 .348.064.475.192A.645.645 0 018 2.667a.645.645 0 01-.192.475.645.645 0 01-.475.191h-4v9.334h9.334v-4c0-.19.064-.348.191-.475A.645.645 0 0113.333 8c.19 0 .348.064.475.192a.645.645 0 01.192.475v4c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm9.334-9.733L6.933 10a.632.632 0 01-.466.183A.632.632 0 016 10a.632.632 0 01-.183-.467c0-.189.06-.344.183-.466l5.733-5.734H10a.645.645 0 01-.475-.191.645.645 0 01-.192-.475c0-.19.064-.348.192-.475A.645.645 0 0110 2h3.333c.19 0 .348.064.475.192a.645.645 0 01.192.475V6a.645.645 0 01-.192.475.645.645 0 01-.475.192.645.645 0 01-.475-.192.645.645 0 01-.191-.475V4.267z"
        ></path>
      </g>
    </svg>
  );
}

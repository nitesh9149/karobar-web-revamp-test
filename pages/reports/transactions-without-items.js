import { DateTooltip } from "@/components/date-tooltip";
import { TextHoverCard } from "@/components/hover-cards";
import {
  getNameFromTransactionType,
  TRANSACTION_TYPES,
} from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { NotFoundSection } from "@/components/reports/not-found-section";
import TransactionRowWrapper from "@/components/transaction-row-wrapper";
import { Page, PageHeader } from "@/components/ui/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";

const TransactionWithoutItemsPage = () => {
  const { t } = useTranslation();
  const startDate = new URLSearchParams(window.location.search).get(
    "start_date",
  );
  const endDate = new URLSearchParams(window.location.search).get("end_date");

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({
      transactions_without_items: true,
      start_date: startDate,
      end_date: endDate,
    });

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionData?.length,
      totalDbRowCount: transactionCount,
    });

  const { data: paymentMethods } = usePaymentAccounts();

  return (
    <>
      <NextSeo title={t("transactionsWithoutItems")} />
      <Page className="space-y-6">
        <PageHeader back title="transactionsWithoutItems" />
        <div>
          {!isLoading && transactionCount < 1 ? (
            <NotFoundSection />
          ) : (
            <Table
              ref={tableContainerRef}
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>
                    {t("transaction")} {t("type")}
                  </TableHead>
                  <TableHead>{t("partyName")}</TableHead>
                  <TableHead>{t("totalAmount")}</TableHead>
                  <TableHead>{t("remarks")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton col={6} />
                ) : (
                  transactionData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      transaction={transaction}
                      paymentMethods={paymentMethods}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
              </TableBody>
            </Table>
          )}
        </div>
      </Page>
    </>
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const currencyFormatter = useCurrencyPositionFormatter();

  const { t } = useTranslation();

  const translatedTypeWithNo = useTranslatedTypeWithNumber()({
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });

  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-44 break-words">
        {translatedTypeWithNo || TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-48">
        {getNameFromTransactionType(transaction, t)}
      </TableCell>
      <TableCell>
        {Number(transaction?.total_amount)
          ? currencyFormatter(transaction.total_amount)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.note ? (
          <TextHoverCard text={transaction.note} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
    </TransactionRowWrapper>
  );
};

DashboardLayoutWrapper(TransactionWithoutItemsPage);
export default TransactionWithoutItemsPage;

import React, { Fragment, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { NotFoundSection } from "../not-found-section";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import {
  partyReportsKeys,
  useReportsPartyStatementOverview,
  useReportsPartyStatements,
} from "@/features/reports/queries-mutations";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { DateTooltip } from "@/components/date-tooltip";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportsPartyCombobox } from "./reports-party-combobox";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { PartyStatementPdf } from "./party-statement-pdf";
import { getReportsPdfPartyStatement } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { useBusinessStore } from "@/stores/business";
import { formatDateToISOWithTime } from "@/utils";
import {
  getPartyAdjustmentTitle,
  isPartyAdjustmentType,
} from "@/features/parties/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

const PARTY_STATEMENT_COLUMN_MAP = [
  {
    type: "date",
    column: "date",
    accessor: (value) => value?.date,
  },
  {
    column: "transaction",
    accessor: (value) => {
      if (isPartyAdjustmentType(value.type)) {
        return getPartyAdjustmentTitle(value.type);
      }
      return `${value?.type_title}`;
    },
  },
  {
    column: "remarks",
    accessor: (value) => `${value?.note ?? ""}`,
  },
  {
    column: "billNo",
    accessor: (value) =>
      value?.manual_number
        ? `${value.manual_number}`
        : value?.number
          ? `${value.number}`
          : "",
  },
  {
    type: "amount",
    column: "total",
    accessor: (value) => Math.abs(value?.total_amount ?? 0),
  },
  {
    type: "amount",
    column: "recSlashPaid",
    accessor: (value) =>
      isPartyAdjustmentType(value?.type) ||
      value?.type === "party-opening-balance"
        ? 0
        : value?.debit > 0
          ? value.debit
          : (value?.credit ?? 0),
  },
  {
    type: "amount",
    column: "due",
    accessor: (value) =>
      isPartyAdjustmentType(value?.type) ||
      value?.type === "payment-in" ||
      value?.type === "payment-out"
        ? 0
        : Math.abs(value?.balance_amount ?? 0),
  },
  {
    type: "amount",
    column: "runningBalance",
    accessor: (value) => value?.running_total ?? 0,
  },
];

const PartyStatementReportSection = () => {
  const [showItemsInPdf, setShowItemsInPdf] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();
  const initialId = router?.query?.partyId;
  const initialName = router?.query?.partyName;
  const initialAddress = router?.query?.partyAddress || "";
  const initialPhoneNumber = router?.query?.partyPhoneNumber || "";
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const [party, setParty] = useState(
    initialId && initialName
      ? {
          idx: initialId,
          name: initialName,
          address: initialAddress,
          phone_number: initialPhoneNumber,
        }
      : "",
  );

  const filterObj = {
    page_size: 10,
    party: party?.idx || null,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsPartyStatements(
      {
        ...filterObj,
      },
      { enabled: !!party?.idx, placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsPartyStatementOverview(
    {
      ...filterObj,
    },
    {
      enabled: !!party?.idx,
    },
  );

  const { data: paymentMethods } = usePaymentAccounts();

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  const showRemarksColumn = partiesData?.some((item) => item.note);

  return (
    <>
      <NextSeo
        title={t(party?.name ? "partyStatementFill" : "partyStatement", {
          partyName: party?.name,
        })}
      />

      <div className="h-full pb-6">
        <div className="space-y-4">
          <ReportSectionHeaders
            count={partiesCount}
            title="partyStatement"
            fileName={`${party?.name}_Statement`}
            filterObj={filterObj}
            disabled={isLoading || partiesCount < 1}
            pdfProps={{
              partyName: party?.name,
              partyPhoneNumber: party?.phone_number,
              partyAddress: party?.address,
              totalEntries: partiesCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              totalSales: overview?.total_sales,
              totalPurchases: overview?.total_purchases,
              moneyIn: overview?.total_money_in,
              moneyOut: overview?.total_money_out,
              balance: overview?.balance,
              showItemsInPdf: showItemsInPdf ?? false,
            }}
            columnMap={PARTY_STATEMENT_COLUMN_MAP}
            fetchFn={getReportsPdfPartyStatement}
            querykeyFn={partyReportsKeys.partyStatementInfiniteList}
            pdfComponent={PartyStatementPdf}
          />
          <div className="flex items-center justify-start flex-wrap gap-3">
            <ReportsPartyCombobox
              value={party}
              onChange={setParty}
              autoFocus={!party?.idx}
            />
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
            {!isPersonalFinance && (
              <Label className="font-normal text-16 flex-shrink-0 flex items-center gap-x-2">
                <Checkbox
                  checked={showItemsInPdf}
                  onCheckedChange={setShowItemsInPdf}
                />
                {t("PDFWithItem")}
              </Label>
            )}
          </div>
          {party?.idx && (
            <ReportCardWrapper count={partiesCount}>
              <ReportCard
                amount={Math.abs(overview?.balance ?? 0)}
                amountClassName={
                  overview?.balance >= 0 ? "text-primary" : "text-error"
                }
                description={
                  overview?.balance >= 0
                    ? `${t("total")} ${t("receivable")}`
                    : `${t("total ")} ${t("payable")}`
                }
              />

              {isPersonalFinance ? null : (
                <Fragment>
                  <ReportCard
                    amount={overview?.total_sales ?? 0}
                    description="totalSales"
                    info={`${t("sales")} - ${t("salesReturn")}`}
                  />
                  <ReportCard
                    amount={overview?.total_purchases ?? 0}
                    description="totalPurchases"
                    info={`${t("purchase")} - ${t("purchaseReturn")}`}
                  />
                </Fragment>
              )}
              <ReportCard
                description="moneyIn"
                amount={overview?.total_money_in ?? 0}
              />
              <ReportCard
                description="moneyOut"
                amount={overview?.total_money_out ?? 0}
              />
            </ReportCardWrapper>
          )}
          {!party?.idx ? (
            <NotFoundSection title="selectPartyToViewReport" />
          ) : !isLoading && partiesCount < 1 ? (
            <NotFoundSection />
          ) : (
            <Table
              ref={tableContainerRef}
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("transaction")}</TableHead>
                  {showRemarksColumn && <TableHead>{t("remarks")}</TableHead>}
                  <TableHead>{t("total")}</TableHead>
                  <TableHead>{t("recSlashPaid")}</TableHead>
                  <TableHead>{t("due")}</TableHead>
                  <TableHead>{t("runningBalance")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton col={6} />
                ) : (
                  partiesData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      showRemarksColumn={showRemarksColumn}
                      transaction={transaction}
                      paymentMethods={paymentMethods}
                      overviewBalance={overview?.balance}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction, showRemarksColumn, paymentMethods }) => {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
      disableDialogTransactionTypes={[
        TRANSACTION_TYPE.addBalance,
        TRANSACTION_TYPE.reduceBalance,
      ]}
      getPartyName={(transaction) => transaction.party_name}
      getPartyBalance={(transaction) => transaction.running_total}
    >
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-44">
        {isPartyAdjustmentType(transaction.type) ? (
          getPartyAdjustmentTitle(transaction.type)
        ) : (
          <Fragment>
            {transaction?.type_title
              ? `${transaction.type_title} ${
                  transaction?.number
                    ? `#${
                        transaction.manual_number
                          ? transaction.manual_number
                          : transaction.number
                      }`
                    : ""
                }`
              : TABLE_FALLBACK_TEXT}
          </Fragment>
        )}
      </TableCell>
      {showRemarksColumn && (
        <TableCell className="max-w-32">{transaction?.note}</TableCell>
      )}
      <TableCell>
        {transaction?.total_amount
          ? currencyPositionFormatter(Math.abs(transaction.total_amount ?? 0))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {isPartyAdjustmentType(transaction.type) ||
        ["opening-balance", "party-opening-balance"].includes(transaction?.type)
          ? TABLE_FALLBACK_TEXT
          : transaction?.debit > 0
            ? currencyPositionFormatter(transaction.debit ?? 0)
            : transaction?.credit > 0
              ? currencyPositionFormatter(transaction.credit ?? 0)
              : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.type === "payment-in" ||
        transaction?.type === "payment-out" ||
        isPartyAdjustmentType(transaction?.type)
          ? TABLE_FALLBACK_TEXT
          : transaction?.balance_amount
            ? currencyPositionFormatter(
                Math.abs(transaction.balance_amount ?? 0),
              )
            : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell
        className={
          transaction?.running_total > 0
            ? "text-primary"
            : transaction?.running_total < 0
              ? "text-error"
              : ""
        }
      >
        {currencyPositionFormatter(Math.abs(transaction?.running_total ?? 0))}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { PartyStatementReportSection };

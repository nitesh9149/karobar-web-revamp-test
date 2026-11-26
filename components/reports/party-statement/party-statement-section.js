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
import { cn, formatDateToISOWithTime } from "@/utils";
import { isPartyAdjustmentType } from "@/features/parties/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getTransactionTypes } from "@/features/payment-accounts/components/transactions";
import mixpanel from "@/lib/mixpanel";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";

const ALL_TRANSACTIONS = "all_transactions";

const PartyStatementReportSection = () => {
  const [showItemsInPdf, setShowItemsInPdf] = useState(false);
  const [isSwitchActive, setIsSwitchActive] = useState(true);
  const router = useRouter();
  const { t } = useTranslation();
  const initialId = router?.query?.partyId;
  const initialName = router?.query?.partyName;
  const initialAddress = router?.query?.partyAddress || "";
  const initialPhoneNumber = router?.query?.partyPhoneNumber || "";
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

  // legacy expenses have no party, so they never show up in a party statement
  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();
  const transactionTypes = withoutHiddenTransactionTypes(
    getTransactionTypes(isPersonalFinance),
    hiddenTransactionTypes,
  ).filter(
    ({ value }) =>
      isPartyWiseExpenseEnabled || value !== TRANSACTION_TYPE.expense,
  );

  const translateTypeWithNumber = useTranslatedTypeWithNumber();

  const [transactionType, setTransactionType] = useState(ALL_TRANSACTIONS);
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

  const PARTY_STATEMENT_COLUMN_MAP = [
    { column: "date", accessor: (value) => value?.date, type: "date" },
    {
      column: "transaction",
      accessor: (value) => {
        const transaction = translateTypeWithNumber({
          type: value.type,
          number: value.number,
          manualNumber: value.manual_number,
          balanceAmount: value.balance_amount,
        });
        return value?.type === "expense" && value?.category_title
          ? `${transaction} - ${value.category_title}`
          : transaction;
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
    isSwitchActive
      ? {
          column: "debit",
          accessor: (value) => Math.abs(value?.debit ?? 0),
          type: "amount",
        }
      : {
          column: "total",
          accessor: (value) => Math.abs(value?.total_amount ?? 0),
          type: "amount",
        },

    isSwitchActive
      ? {
          column: "credit",
          accessor: (value) => Math.abs(value?.credit ?? 0),
          type: "amount",
        }
      : {
          column: "recSlashPaid",
          accessor: (value) =>
            isPartyAdjustmentType(value?.type) ||
            value?.type === "party-opening-balance"
              ? 0
              : ["payment-in", "payment-out"].includes(value?.type)
                ? Math.abs(value?.total_amount ?? 0)
                : value?.used_amount,
          type: "amount",
        },
    ...(!isSwitchActive
      ? [
          {
            column: "due",
            accessor: (value) =>
              isPartyAdjustmentType(value?.type) ||
              value?.type === "payment-in" ||
              value?.type === "payment-out"
                ? 0
                : Math.abs(value?.balance_amount ?? 0),
            type: "amount",
          },
        ]
      : []),
    {
      column: "runningBalance",
      accessor: (value) => value?.running_total ?? 0,
      type: "amount",
    },
  ];

  const filterObj = {
    page_size: 10,
    party: party?.idx || null,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
    type: transactionType === ALL_TRANSACTIONS ? null : transactionType,
    // accounting view asks the API for debit/credit figures; normal view
    // sends no mode at all (axios drops undefined params)
    mode: isSwitchActive ? "accounting" : undefined,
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
            fileName={t("partyStatementFilenameFill", { party: party?.name })}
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
              totalDebit: overview?.total_debit,
              totalCredit: overview?.total_credit,
              balance: overview?.balance,
              showItemsInPdf: Boolean(showItemsInPdf),
              isSwitchActive: Boolean(isSwitchActive),
            }}
            columnMap={PARTY_STATEMENT_COLUMN_MAP}
            fetchFn={getReportsPdfPartyStatement}
            querykeyFn={partyReportsKeys.partyStatementInfiniteList}
            pdfComponent={PartyStatementPdf}
          />
          <section className="flex items-center justify-between">
            <div className="flex flex-wrap items-center justify-start gap-3">
              <ReportsPartyCombobox
                value={party}
                onChange={setParty}
                autoFocus={!party?.idx}
              />

              <Select
                value={transactionType}
                onValueChange={(type) => {
                  setTransactionType(type);
                  mixpanel.trackFilterTransactionByType(type);
                }}
              >
                <SelectTrigger intent="outline">
                  <SelectValue placeholder={t("transactions")} />
                </SelectTrigger>
                <SelectContent className="p-1">
                  {transactionTypes.map(({ label, value }) => (
                    <SelectItemWithItemText key={value} value={value}>
                      {t(label)}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>

              <DateRangeFilter
                selected={selectedDate}
                onSelect={setSelectedDate}
              />
              {!isPersonalFinance && (
                <Label className="flex items-center flex-shrink-0 font-normal text-16 gap-x-2">
                  <Checkbox
                    checked={showItemsInPdf}
                    onCheckedChange={setShowItemsInPdf}
                  />
                  {t("PDFWithItem")}
                </Label>
              )}
            </div>
            <IconSwitch
              isSwitchActive={isSwitchActive}
              setIsSwitchActive={setIsSwitchActive}
            />
          </section>

          {party?.idx && (
            <ReportCardWrapper count={partiesCount}>
              <ReportCard
                amount={Math.abs(overview?.balance ?? 0)}
                amountClassName={
                  overview?.balance >= 0 ? "text-primary" : "text-error"
                }
                description={t(
                  isSwitchActive
                    ? "netBalance"
                    : overview?.balance >= 0
                      ? "totalReceivable"
                      : "totalPayable",
                )}
              />

              {isPersonalFinance || isSwitchActive ? null : (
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
                amount={
                  isSwitchActive
                    ? (Math.abs(overview?.total_debit) ?? 0)
                    : (overview?.total_money_in ?? 0)
                }
                description={isSwitchActive ? "totalDebit" : "moneyIn"}
              />
              <ReportCard
                amount={
                  isSwitchActive
                    ? (Math.abs(overview?.total_credit) ?? 0)
                    : (overview?.total_money_out ?? 0)
                }
                description={isSwitchActive ? "totalCredit" : "moneyOut"}
              />
              {isSwitchActive && (
                <ReportCard
                  amount={overview?.count ?? 0}
                  description="totalEntries"
                  type="entries"
                />
              )}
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
                  <TableHead>{t(isSwitchActive ? "debit" : "total")}</TableHead>
                  <TableHead>
                    {t(isSwitchActive ? "credit" : "recSlashPaid")}
                  </TableHead>
                  {!isSwitchActive && <TableHead>{t("due")}</TableHead>}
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
                      isSwitchActive={isSwitchActive}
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

const TransactionRow = ({
  isSwitchActive,
  transaction,
  showRemarksColumn,
  paymentMethods,
}) => {
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  const isTransactionSaleOrPurchaseReturn =
    transaction.type === "sale" || transaction.type === "purchase-return";

  const isTransactionPurchaseOrSaleReturn =
    transaction.type === "purchase" || transaction.type === "sale-return";

  const isTransactionExpense = transaction.type === "expense";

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
        {translateTypeWithNumber({
          party: true,
          type: transaction.type,
          number: transaction.number,
          manualNumber: transaction.manual_number,
          balanceAmount: transaction.balance_amount,
        })}
        {isTransactionExpense && transaction?.category_title
          ? ` - ${transaction.category_title}`
          : ""}
      </TableCell>
      {showRemarksColumn && (
        <TableCell className="max-w-32">{transaction?.note}</TableCell>
      )}
      {isSwitchActive ? (
        <TableCell>
          {transaction?.debit
            ? currencyPositionFormatter(Math.abs(transaction.debit ?? 0))
            : isTransactionSaleOrPurchaseReturn
              ? currencyPositionFormatter(0)
              : TABLE_FALLBACK_TEXT}
        </TableCell>
      ) : (
        <TableCell>
          {transaction?.total_amount
            ? currencyPositionFormatter(Math.abs(transaction.total_amount ?? 0))
            : TABLE_FALLBACK_TEXT}
        </TableCell>
      )}

      {isSwitchActive ? (
        <TableCell>
          {transaction?.credit
            ? currencyPositionFormatter(Math.abs(transaction.credit ?? 0))
            : isTransactionPurchaseOrSaleReturn
              ? currencyPositionFormatter(0)
              : TABLE_FALLBACK_TEXT}
        </TableCell>
      ) : (
        <TableCell>
          {isPartyAdjustmentType(transaction.type) ||
          ["opening-balance", "party-opening-balance"].includes(
            transaction?.type,
          )
            ? TABLE_FALLBACK_TEXT
            : ["payment-in", "payment-out"].includes(transaction?.type)
              ? currencyPositionFormatter(transaction.total_amount ?? 0)
              : Number(transaction.used_amount) > 0
                ? currencyPositionFormatter(transaction.used_amount ?? 0)
                : TABLE_FALLBACK_TEXT}
        </TableCell>
      )}

      {!isSwitchActive && (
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
      )}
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

const IconSwitch = ({ isSwitchActive, setIsSwitchActive }) => {
  return (
    <div className="relative flex bg-surface p-0.5 rounded-4 gap-1 w-max">
      {/* Sliding background indicator */}
      <div
        className={cn(
          "absolute top-0.5 h-9 w-9 rounded-4 bg-background transition-transform duration-300",
          isSwitchActive ? "translate-x-full left-1.5" : "translate-x-0",
        )}
      />

      {/* Button 1: Normal View */}
      <Tooltip>
        <TooltipTrigger asChild>
          <IconButton
            className={cn(
              "relative z-10 border-none transition-colors duration-200 focus:ring-0 focus:ring-offset-0",
              !isSwitchActive ? "text-icon-hover" : "bg-transparent",
            )}
            onClick={() => setIsSwitchActive(false)}
            label="Normal View"
            intent="neutralOutline"
          >
            <StacksIcon />
          </IconButton>
        </TooltipTrigger>
        <TooltipContent title="normalView" />
      </Tooltip>

      {/* Button 2: Accounting View */}
      <Tooltip>
        <TooltipTrigger asChild>
          <IconButton
            className={cn(
              "relative z-10 border-none transition-colors duration-200 focus:ring-0 focus:ring-offset-0",
              isSwitchActive ? "text-icon-hover" : "bg-transparent",
            )}
            onClick={() => setIsSwitchActive(true)}
            label="Accounting View"
            intent="neutralOutline"
          >
            <FinanceIcon />
          </IconButton>
        </TooltipTrigger>
        <TooltipContent title="accountingView" />
      </Tooltip>
    </div>
  );
};
const StacksIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    fill="none"
    viewBox="0 0 20 20"
  >
    <mask
      id="mask0_750_58918"
      width="20"
      height="20"
      x="0"
      y="0"
      maskUnits="userSpaceOnUse"
      style={{ maskType: "alpha" }}
    >
      <path fill="#D9D9D9" d="M0 0h20v20H0z"></path>
    </mask>
    <g mask="url(#mask0_750_58918)">
      <path
        fill="currentColor"
        d="M10 11.438a1.6 1.6 0 0 1-.792-.209L2.167 7.396a.74.74 0 0 1-.323-.313.9.9 0 0 1-.094-.416q0-.23.094-.417a.74.74 0 0 1 .323-.313l7.041-3.833q.188-.104.386-.156a1.6 1.6 0 0 1 .812 0q.197.052.386.156l7.041 3.833a.74.74 0 0 1 .323.313.9.9 0 0 1 .094.417.9.9 0 0 1-.094.416.74.74 0 0 1-.323.313l-7.041 3.833a1.59 1.59 0 0 1-.792.208m0 1.666 6.542-3.562q.041-.021.395-.105.355 0 .594.24.24.24.24.594a.84.84 0 0 1-.104.416.8.8 0 0 1-.334.313l-6.541 3.563q-.188.104-.386.156a1.6 1.6 0 0 1-.812 0 1.7 1.7 0 0 1-.386-.156L2.667 11a.8.8 0 0 1-.334-.312.84.84 0 0 1-.104-.417q0-.354.24-.594a.8.8 0 0 1 .791-.208q.095.03.198.073zm0 3.334 6.542-3.563q.041-.021.395-.104.355 0 .594.24.24.24.24.593a.84.84 0 0 1-.104.417.8.8 0 0 1-.334.312l-6.541 3.563q-.188.104-.386.156a1.6 1.6 0 0 1-.812 0 1.7 1.7 0 0 1-.386-.156l-6.541-3.563a.8.8 0 0 1-.334-.312.84.84 0 0 1-.104-.417q0-.354.24-.594a.8.8 0 0 1 .791-.208q.095.03.198.073z"
      ></path>
    </g>
  </svg>
);

const FinanceIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    fill="none"
    viewBox="0 0 20 20"
  >
    <mask
      id="mask0_750_59028"
      width="20"
      height="20"
      x="0"
      y="0"
      maskUnits="userSpaceOnUse"
      style={{ maskType: "alpha" }}
    >
      <path fill="#D9D9D9" d="M0 0h20v20H0z"></path>
    </mask>
    <g mask="url(#mask0_750_59028)">
      <path
        fill="currentColor"
        d="M4.167 17.5q-.688 0-1.177-.49a1.6 1.6 0 0 1-.49-1.177v-12.5q0-.354.24-.593.24-.24.593-.24.354 0 .594.24t.24.593v12.5h12.5q.354 0 .593.24.24.24.24.594t-.24.593a.8.8 0 0 1-.593.24zM5.833 15a.8.8 0 0 1-.593-.24.8.8 0 0 1-.24-.593V8.333q0-.354.24-.593.24-.24.593-.24H7.5q.354 0 .594.24t.24.593v5.834q0 .354-.24.593A.8.8 0 0 1 7.5 15zM10 15a.8.8 0 0 1-.594-.24.8.8 0 0 1-.24-.593v-10q0-.354.24-.594t.594-.24h1.667q.354 0 .593.24.24.24.24.594v10q0 .354-.24.593a.8.8 0 0 1-.593.24zm4.167 0a.8.8 0 0 1-.594-.24.8.8 0 0 1-.24-.593v-2.5q0-.354.24-.594t.594-.24h1.666q.354 0 .594.24t.24.594v2.5q0 .354-.24.593a.8.8 0 0 1-.594.24z"
      ></path>
    </g>
  </svg>
);

export { PartyStatementReportSection };

import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useTranslation } from "@/lib/next-i18next";
import { useMemo, useState } from "react";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { staffReportTransactionTypes } from "../static-data";
import { ReportsStaffCombobox } from "./reports-staff-combobox";
import { StaffReportPdf } from "./staff-report-pdf";
import {
  staffReportsKeys,
  useReportsStaff,
  useReportsStaffTransactionOverview,
} from "@/features/reports/queries-mutations";
import { getReportsStaff } from "@/features/reports/services";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { getNameFromTransactionType } from "../all-transactions-report/all-transactions-report-section";
import { formatDateToISOWithTime } from "@/utils";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const entriesOptions = [
  { label: "createdEntries", value: "createdEntries" },
  { label: "lastModifiedEntries", value: "lastModifiedEntries" },
];

const StaffReportSection = () => {
  const { t } = useTranslation();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const [staff, setStaff] = useState(null);
  const [selectedType, setSelectedType] = useState(
    staffReportTransactionTypes[0].value,
  );
  const [selectedEntriesType, setSelectedEntriesType] = useState(
    entriesOptions[0].value,
  );
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const filtersReady = Boolean(staff) && Boolean(selectedType);

  // API expects action=created|updated, with date filters keyed by the action.
  const action =
    selectedEntriesType === "lastModifiedEntries" ? "updated" : "created";
  const isUpdated = action === "updated";

  // selectedType drives the endpoint (parties / inventory-items / transactions);
  // for the transactions endpoint it also doubles as the `type` filter value.
  const isPartiesView = selectedType === "parties";
  const isInventoryView = selectedType === "inventory-items";
  const isTransactionsView = !isPartiesView && !isInventoryView;

  // The "all transactions" option carries the full type array; its amount-wise
  // breakdown cards only make sense when that option is selected.
  const allTransactionsValue = staffReportTransactionTypes.find(
    (option) => option.label === "allTransactions",
  )?.value;
  const isAllTransactions =
    isTransactionsView && String(selectedType) === String(allTransactionsValue);

  const filterObj = {
    staff: staff?.idx,
    selected_type: selectedType,
    action,
    [isUpdated ? "updated_start_date" : "created_start_date"]:
      formatDateToISOWithTime(selectedDate?.from),
    [isUpdated ? "updated_end_date" : "created_end_date"]:
      formatDateToISOWithTime(selectedDate?.to, false),
    ...(isTransactionsView
      ? { type: isAllTransactions ? "" : selectedType }
      : {}),
  };

  const { data, isLoading, isFetching, isFetchingNextPage, fetchNextPage } =
    useReportsStaff(filterObj, {
      enabled: filtersReady,
    });

  const reportCount = data?.pages?.[0]?.count ?? 0;
  const reportData = data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: reportData?.length,
      totalDbRowCount: reportCount,
    });

  const selectedTypeOption = staffReportTransactionTypes?.find(
    ({ value }) => value === selectedType,
  );
  const selectedActivityOption = entriesOptions.find(
    ({ value }) => value === selectedEntriesType,
  );

  // Overview is a transactions-only endpoint: "all transactions" sends an empty
  // type, a single transaction type sends its own value. It is fetched only for
  // transaction views (parties/inventory derive their count from the list API).
  const overviewType =
    !isTransactionsView || isAllTransactions ? "" : selectedType;
  const { selected_type, ...overviewRest } = filterObj;
  const overviewParams = { ...overviewRest, type: overviewType };
  const { data: overviewData } = useReportsStaffTransactionOverview(
    overviewParams,
    { enabled: filtersReady && isTransactionsView },
  );

  // totalEntries: transaction views use the overview count; parties/inventory
  // use the list (/parties/, /items/) count.
  const totalEntries = isTransactionsView
    ? (overviewData?.total_entries ?? reportCount)
    : reportCount;

  // The totalEntries card is always shown. The amount cards are shown per
  // selected type: "all transactions" shows the full breakdown, each specific
  // type shows only its matching total, and types without a matching total
  // (parties, inventory-items, quotation, orders, delivery note) show none.
  const cardVisibility = useMemo(
    () => ({
      totalSales:
        isAllTransactions || ["sale", "sale-return"].includes(selectedType),
      totalPurchases:
        isAllTransactions ||
        ["purchase", "purchase-return"].includes(selectedType),
      totalPaymentsIn: isAllTransactions || selectedType === "payment-in",
      totalPaymentsOut: isAllTransactions || selectedType === "payment-out",
      totalExpense: isAllTransactions || selectedType === "expense",
      totalOtherIncome: isAllTransactions || selectedType === "income",
    }),
    [isAllTransactions, selectedType],
  );

  // Excel summary mirrors the on-screen cards: totalEntries always, plus any
  // visible breakdown cards.
  const excelSummary = useMemo(() => {
    const breakdown = [
      {
        key: "totalSales",
        label: "totalSales",
        value: overviewData?.total_sales,
      },
      {
        key: "totalPurchases",
        label: "totalPurchases",
        value: overviewData?.total_purchases,
      },
      {
        key: "totalPaymentsIn",
        label: "totalPaymentsIn",
        value: overviewData?.payment_in,
      },
      {
        key: "totalPaymentsOut",
        label: "totalPaymentsOut",
        value: overviewData?.payment_out,
      },
      {
        key: "totalExpense",
        label: "totalExpense",
        value: overviewData?.total_expenses,
      },
      {
        key: "totalOtherIncome",
        label: "totalOtherIncome",
        value: overviewData?.total_incomes,
      },
    ];
    return [
      { label: "totalEntries", value: totalEntries },
      ...breakdown
        .filter(({ key }) => cardVisibility[key])
        .map(({ label, value }) => ({ label, value })),
    ];
  }, [cardVisibility, totalEntries, overviewData]);

  // API returns created_on / modified_on; show the one matching the activity.
  const getRowDate = (v) =>
    selectedEntriesType === "lastModifiedEntries"
      ? v?.modified_on
      : v?.created_on;

  const STAFF_COLUMN_MAP = isPartiesView
    ? [
        { type: "date", column: "date", accessor: getRowDate },
        { column: "partyName", accessor: (v) => v?.name },
        { column: "partyType", accessor: (v) => v?.party_type },
        { column: "phoneNumber", accessor: (v) => v?.phone_number },
      ]
    : isInventoryView
      ? [
          { type: "date", column: "date", accessor: getRowDate },
          { column: "itemName", accessor: (v) => v?.name },
          { column: "itemCategory", accessor: (v) => v?.category_name },
        ]
      : [
          { type: "date", column: "date", accessor: getRowDate },
          {
            column: "txnType",
            accessor: (v) =>
              translateTypeWithNumber({
                type: v?.type,
                number: v?.number,
                manualNumber: v?.manual_number,
              }),
          },
          { column: "name", accessor: (v) => getNameFromTransactionType(v, t) },
          {
            type: "amount",
            column: "totalAmount",
            accessor: (v) => v?.total_amount,
          },
          {
            type: "amount",
            column: "rec/paidAmount",
            accessor: (v) => v?.used_amount,
          },
          {
            type: "amount",
            column: "balanceAmount",
            accessor: (v) => v?.balance_amount,
          },
        ];

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={filtersReady ? reportCount : 0}
          title="staffReport"
          filterObj={filterObj}
          disabled={!filtersReady}
          pdfProps={{
            selectedType,
            transactionType: selectedTypeOption
              ? t(selectedTypeOption.label)
              : "",
            activity: selectedActivityOption
              ? t(selectedActivityOption.label)
              : "",
            activityValue: selectedEntriesType,
            cardVisibility,
            staffName: staff?.name,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalEntries,
            totalSales: overviewData?.total_sales,
            totalPurchases: overviewData?.total_purchases,
            totalPaymentsIn: overviewData?.payment_in,
            totalPaymentsOut: overviewData?.payment_out,
            totalExpenses: overviewData?.total_expenses,
            totalOtherIncome: overviewData?.total_incomes,
          }}
          columnMap={STAFF_COLUMN_MAP}
          fetchFn={getReportsStaff}
          querykeyFn={staffReportsKeys.staffReportInfiniteList}
          pdfComponent={StaffReportPdf}
          excelSummary={excelSummary}
        />
        <div className="flex flex-wrap items-start justify-start gap-3">
          <ReportsStaffCombobox value={staff} onChange={setStaff} />

          <Select value={selectedType ?? ""} onValueChange={setSelectedType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder={t("transactionType")} />
            </SelectTrigger>
            <SelectContent>
              {staffReportTransactionTypes?.map(({ label, value }) => (
                <SelectItemWithItemText key={label} value={value}>
                  {t(label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedEntriesType}
            onValueChange={setSelectedEntriesType}
          >
            <SelectTrigger intent="outline">
              <SelectValue placeholder={t("allEntries")} />
            </SelectTrigger>
            <SelectContent>
              {entriesOptions?.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {t(label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>

          <DateRangeFilter
            selected={selectedDate}
            onSelect={(range) => setSelectedDate(range)}
          />
        </div>
        {filtersReady && (
          <ReportCardWrapper count={reportCount}>
            <ReportCard
              amount={totalEntries}
              description="totalEntries"
              type="entries"
            />
            {cardVisibility.totalSales && (
              <ReportCard
                amount={overviewData?.total_sales}
                description="totalSales"
                info={`${t("sales")} - ${t("salesReturn")}`}
              />
            )}
            {cardVisibility.totalPurchases && (
              <ReportCard
                amount={overviewData?.total_purchases}
                description="totalPurchases"
                info={`${t("purchase")} - ${t("purchaseReturn")}`}
              />
            )}
            {cardVisibility.totalPaymentsIn && (
              <ReportCard
                amount={overviewData?.payment_in}
                description="totalPaymentsIn"
              />
            )}
            {cardVisibility.totalPaymentsOut && (
              <ReportCard
                amount={overviewData?.payment_out}
                description="totalPaymentsOut"
              />
            )}
            {cardVisibility.totalExpense && (
              <ReportCard
                amount={overviewData?.total_expenses}
                description="totalExpense"
              />
            )}
            {cardVisibility.totalOtherIncome && (
              <ReportCard
                amount={overviewData?.total_incomes}
                description="totalOtherIncome"
              />
            )}
          </ReportCardWrapper>
        )}
        {!filtersReady ? (
          <NotFoundSection title="selectStaffToViewReport" />
        ) : !isLoading && reportCount < 1 ? (
          <NotFoundSection />
        ) : (
          <StaffReportTable
            isLoading={isLoading}
            isFetchingNextPage={isFetchingNextPage}
            reportData={reportData}
            getRowDate={getRowDate}
            tableContainerRef={tableContainerRef}
            fetchMoreOnBottomReached={fetchMoreOnBottomReached}
            view={
              isPartiesView
                ? "parties"
                : isInventoryView
                  ? "inventory"
                  : "transactions"
            }
          />
        )}
      </div>
    </div>
  );
};

function StaffReportTable({
  reportData,
  isLoading,
  isFetchingNextPage,
  view,
  getRowDate,
  tableContainerRef,
  fetchMoreOnBottomReached,
}) {
  const { t } = useTranslation();
  const { data: paymentMethods } = usePaymentAccounts();

  const colCount = view === "parties" ? 4 : view === "inventory" ? 3 : 6;

  return (
    <Table
      ref={tableContainerRef}
      onTableContainerScroll={fetchMoreOnBottomReached}
    >
      <TableHeader>
        <TableRow>
          <TableHead>{t("date")}</TableHead>
          {view === "parties" && (
            <>
              <TableHead>{t("partyName")}</TableHead>
              <TableHead>{t("partyType")}</TableHead>
              <TableHead>{t("phoneNumber")}</TableHead>
            </>
          )}
          {view === "inventory" && (
            <>
              <TableHead>{t("itemName")}</TableHead>
              <TableHead>{t("itemCategory")}</TableHead>
            </>
          )}
          {view === "transactions" && (
            <>
              <TableHead>{t("txnType")}</TableHead>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("totalAmount")}</TableHead>
              <TableHead>{t("rec/paidAmount")}</TableHead>
              <TableHead>{t("balanceAmount")}</TableHead>
            </>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableSkeleton col={colCount} />
        ) : view === "parties" ? (
          reportData?.map((row) => (
            <PartyRow key={row.idx} row={row} getRowDate={getRowDate} />
          ))
        ) : view === "inventory" ? (
          reportData?.map((row) => (
            <InventoryRow key={row.idx} row={row} getRowDate={getRowDate} />
          ))
        ) : (
          reportData?.map((row) => (
            <TransactionRow
              key={row.idx}
              row={row}
              getRowDate={getRowDate}
              paymentMethods={paymentMethods}
            />
          ))
        )}
        {isFetchingNextPage && <TableSkeleton row={5} col={colCount} />}
      </TableBody>
    </Table>
  );
}

function PartyRow({ row, getRowDate }) {
  const router = useRouter();
  const dateFormatter = useDateFormatter();
  const { t } = useTranslation();
  const date = getRowDate(row);
  const isPermissionViewParty = useStaffPermissionCheck(
    row?.party_type === "supplier" ? "view_supplier" : "view_customer",
  );
  return (
    <TableRow
      className="cursor-pointer"
      onClick={() => {
        if (isPermissionViewParty) {
          router.push(`/parties/${row.idx}`);
        }
        mixpanel.trackViewTransactionDetail(row?.party_type);
      }}
    >
      <TableCell>{date ? dateFormatter(date) : TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {row?.party_type ? t(row.party_type) : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.phone_number || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function InventoryRow({ row, getRowDate }) {
  const router = useRouter();
  const dateFormatter = useDateFormatter();
  const date = getRowDate(row);
  const isPermissionViewItem = useStaffPermissionCheck("view_item");
  return (
    <TableRow
      className="cursor-pointer"
      onClick={() => {
        if (isPermissionViewItem) {
          router.push(`/inventory/item-detail/${row.idx}`);
        }
      }}
    >
      <TableCell>{date ? dateFormatter(date) : TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>{row?.category_name || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function TransactionRow({ row, getRowDate, paymentMethods }) {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const dateFormatter = useDateFormatter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const date = getRowDate(row);

  return (
    <TransactionRowWrapper transaction={row} paymentMethods={paymentMethods}>
      <TableCell>{date ? dateFormatter(date) : TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {translateTypeWithNumber({
          type: row.type,
          number: row.number,
          manualNumber: row.manual_number,
        }) || TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{getNameFromTransactionType(row, t)}</TableCell>
      <TableCell>
        {Number(row?.total_amount)
          ? currencyPositionFormatter(row.total_amount)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {Number(row?.used_amount)
          ? currencyPositionFormatter(row.used_amount)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {Number(row?.balance_amount)
          ? currencyPositionFormatter(row.balance_amount)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TransactionRowWrapper>
  );
}

export { StaffReportSection };

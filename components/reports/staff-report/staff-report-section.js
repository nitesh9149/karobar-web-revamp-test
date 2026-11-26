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
import { useEffect, useMemo, useState } from "react";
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
import {
  getNameFromTransactionType,
  getOverviewSummaryItems,
} from "../all-transactions-report/all-transactions-report-section";
import { useBusinessStore } from "@/stores/business";
import { formatDateToISOWithTime } from "@/utils";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { getEntryDate, getEntryDateLabel } from "./utils";
import { BodySm } from "@/components/ui/typography";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";

const entriesOptions = [
  { label: "createdEntries", value: "createdEntries" },
  { label: "lastModifiedEntries", value: "lastModifiedEntries" },
];

const StaffReportSection = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const [staff, setStaff] = useState(null);

  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();
  const transactionTypeOptions = useMemo(
    () =>
      withoutHiddenTransactionTypes(
        staffReportTransactionTypes,
        hiddenTransactionTypes,
      ),
    [hiddenTransactionTypes],
  );

  // Pre-select the staff when navigated here with ?staff=<idx>&name=<name>
  // (e.g. from the staff list "View Staff Report" action).
  const { staff: staffIdxParam, name: staffNameParam } = router.query;
  useEffect(() => {
    if (staffIdxParam) {
      setStaff({ idx: staffIdxParam, name: staffNameParam });
    }
  }, [staffIdxParam, staffNameParam]);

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

  // API expects action=created|updated.
  const action =
    selectedEntriesType === "lastModifiedEntries" ? "updated" : "created";

  // selectedType drives the endpoint (parties / inventory-items / transactions);
  // for the transactions endpoint it also doubles as the `type` filter value.
  const isPartiesView = selectedType === "parties";
  const isInventoryView = selectedType === "inventory-items";
  const isTransactionsView = !isPartiesView && !isInventoryView;

  // The "all transactions" option sends an empty type and shows the full
  // amount-wise breakdown; specific types show only their matching total.
  const isAllTransactions =
    isTransactionsView && selectedType === "all-transactions";

  // Every endpoint keys the date range by the action (created_* vs updated_*).
  const isUpdated = action === "updated";
  const startDate = formatDateToISOWithTime(selectedDate?.from);
  const endDate = formatDateToISOWithTime(selectedDate?.to, false);
  const dateParams = {
    [isUpdated ? "updated_start_date" : "created_start_date"]: startDate,
    [isUpdated ? "updated_end_date" : "created_end_date"]: endDate,
  };

  const filterObj = {
    staff: staff?.idx,
    selected_type: selectedType,
    action,
    ...dateParams,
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

  const selectedTypeOption = transactionTypeOptions?.find(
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

  // Transaction views show the same summary cards as the all-transactions
  // report (full breakdown for "all transactions", per-type totals otherwise).
  // Parties / inventory-items only show the entry count.
  const summaryItems = useMemo(
    () =>
      isTransactionsView
        ? getOverviewSummaryItems({
            selectedType,
            overview: overviewData,
            isPersonalFinance,
            t,
          })
        : [
            {
              type: "entries",
              label: t("totalEntries"),
              value: totalEntries,
            },
          ],
    [
      isTransactionsView,
      selectedType,
      overviewData,
      isPersonalFinance,
      totalEntries,
      t,
    ],
  );

  // Excel summary mirrors the on-screen cards.
  const excelSummary = useMemo(
    () => summaryItems.map(({ label, value }) => ({ label, value })),
    [summaryItems],
  );

  const entryDateColumn = {
    type: "date",
    column: getEntryDateLabel(isUpdated),
    accessor: (v) => getEntryDate(v, isUpdated),
  };

  const STAFF_COLUMN_MAP = isPartiesView
    ? [
        entryDateColumn,
        { column: "partyName", accessor: (v) => v?.name },
        { column: "partyType", accessor: (v) => v?.party_type },
        { column: "phoneNumber", accessor: (v) => v?.phone_number },
      ]
    : isInventoryView
      ? [
          entryDateColumn,
          { column: "itemName", accessor: (v) => v?.name },
          { column: "itemCategory", accessor: (v) => v?.category_name },
        ]
      : [
          entryDateColumn,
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
          disabled={!filtersReady || isLoading || reportCount < 1}
          pdfProps={{
            selectedType,
            transactionType: selectedTypeOption
              ? t(selectedTypeOption.label)
              : "",
            activity: selectedActivityOption
              ? t(selectedActivityOption.label)
              : "",
            activityValue: selectedEntriesType,
            staffName: staff?.name,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalEntries,
            summaryItems,
          }}
          columnMap={STAFF_COLUMN_MAP}
          fetchFn={getReportsStaff}
          querykeyFn={staffReportsKeys.staffReportInfiniteList}
          pdfComponent={StaffReportPdf}
          excelSummary={excelSummary}
        />
        <div className="flex flex-wrap items-start justify-start gap-3">
          <ReportsStaffCombobox
            value={staff}
            onChange={setStaff}
            autoFocus={!staffIdxParam}
          />

          <Select value={selectedType ?? ""} onValueChange={setSelectedType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder={t("transactionType")} />
            </SelectTrigger>
            <SelectContent>
              {transactionTypeOptions?.map(({ label, value }) => (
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
            {summaryItems.map(({ label, value, info, type: cardType }) => (
              <ReportCard
                key={label}
                type={cardType ?? "cash"}
                amount={value}
                description={label}
                info={info}
              />
            ))}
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
            tableContainerRef={tableContainerRef}
            fetchMoreOnBottomReached={fetchMoreOnBottomReached}
            isUpdated={isUpdated}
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
  isUpdated,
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
          <TableHead>{t(getEntryDateLabel(isUpdated))}</TableHead>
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
            <PartyRow key={row.idx} row={row} isUpdated={isUpdated} />
          ))
        ) : view === "inventory" ? (
          reportData?.map((row) => (
            <InventoryRow key={row.idx} row={row} isUpdated={isUpdated} />
          ))
        ) : (
          reportData?.map((row) => (
            <TransactionRow
              key={row.idx}
              row={row}
              isUpdated={isUpdated}
              paymentMethods={paymentMethods}
            />
          ))
        )}
        {isFetchingNextPage && <TableSkeleton row={5} col={colCount} />}
      </TableBody>
    </Table>
  );
}

function PartyRow({ row, isUpdated }) {
  const router = useRouter();
  const { t } = useTranslation();
  const date = getEntryDate(row, isUpdated);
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
      <TableCell>
        {date ? <DateTooltip date={date} /> : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {row?.party_type ? t(row.party_type) : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.phone_number || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function InventoryRow({ row, isUpdated }) {
  const router = useRouter();
  const date = getEntryDate(row, isUpdated);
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
      <TableCell>
        {date ? <DateTooltip date={date} /> : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>{row?.category_name || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function TransactionRow({ row, isUpdated, paymentMethods }) {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const date = getEntryDate(row, isUpdated);

  return (
    <TransactionRowWrapper transaction={row} paymentMethods={paymentMethods}>
      <TableCell>
        {date ? <DateTooltip date={date} /> : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {translateTypeWithNumber({
          type: row.type,
          number: row.number,
          manualNumber: row.manual_number,
        }) || TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {getNameFromTransactionType(row, t)}

        {row?.party_details?.name && row?.type === "expense" && (
          <BodySm>{row.party_details.name}</BodySm>
        )}
      </TableCell>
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

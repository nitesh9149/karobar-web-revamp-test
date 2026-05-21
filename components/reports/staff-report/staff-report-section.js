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
import { useState } from "react";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { staffReportTransactionTypes } from "../static-data";
import { dummyStaffCardDate } from "./dummy-staff-data";
import { ReportsStaffCombobox } from "./reports-staff-combobox";
import { StaffReportPdf } from "./staff-report-pdf";
import {
  staffReportsKeys,
  useReportsStaff,
} from "@/features/reports/queries-mutations";
import { getReportsStaff } from "@/features/reports/services";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { getNameFromTransactionType } from "../all-transactions-report/all-transactions-report-section";
import { formatDateToISOWithTime } from "@/utils";

const entriesOptions = [
  { label: "createdEntries", value: "createdEntries" },
  { label: "lastModifiedEntries", value: "lastModifiedEntries" },
];

const StaffReportSection = () => {
  const { t } = useTranslation();
  const [staff, setStaff] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedEntriesType, setSelectedEntriesType] = useState(
    entriesOptions[0].value,
  );
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const filtersReady = Boolean(staff) && Boolean(selectedType);

  const filterObj = {
    staff: staff?.idx,
    selected_type: selectedType,
    activity: selectedEntriesType,
    start_date: formatDateToISOWithTime(selectedDate?.from),
    end_date: formatDateToISOWithTime(selectedDate?.to, false),
  };

  const { data, isLoading, isFetchingNextPage } = useReportsStaff(filterObj, {
    enabled: filtersReady,
  });

  const reportCount = data?.pages?.[0]?.count ?? 0;
  const reportData = data?.pages?.flatMap((page) => page.results) ?? [];

  const selectedTypeOption = staffReportTransactionTypes?.find(
    ({ value }) => value === selectedType,
  );
  const selectedActivityOption = entriesOptions.find(
    ({ value }) => value === selectedEntriesType,
  );

  const isPartiesView = selectedType === "parties";
  const isInventoryView = selectedType === "inventory-items";
  const isTransactionsView = !isPartiesView && !isInventoryView;

  const STAFF_COLUMN_MAP = isPartiesView
    ? [
        { type: "date", column: "date", accessor: (v) => v?.date },
        { column: "partyName", accessor: (v) => v?.name },
        { column: "partyType", accessor: (v) => v?.party_type },
        { column: "phoneNumber", accessor: (v) => v?.phone_number },
      ]
    : isInventoryView
      ? [
          { type: "date", column: "date", accessor: (v) => v?.date },
          { column: "itemName", accessor: (v) => v?.name },
          { column: "itemCategory", accessor: (v) => v?.category },
        ]
      : [
          { type: "date", column: "date", accessor: (v) => v?.date },
          { column: "txnType", accessor: (v) => v?.type },
          { column: "name", accessor: (v) => v?.party_name },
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
            staffName: staff?.name,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalEntries: reportCount,
            totalSales: dummyStaffCardDate?.totalSales,
            totalPurchases: dummyStaffCardDate?.totalPurchases,
            totalPaymentsIn: dummyStaffCardDate?.totalPaymentIn,
            totalPaymentsOut: dummyStaffCardDate?.totalPaymentOut,
            totalExpenses: dummyStaffCardDate?.totalExpenses,
            totalOtherIncome: dummyStaffCardDate?.totalOtherIncome,
          }}
          columnMap={STAFF_COLUMN_MAP}
          fetchFn={getReportsStaff}
          querykeyFn={staffReportsKeys.staffReportInfiniteList}
          pdfComponent={StaffReportPdf}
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
        {filtersReady && isTransactionsView && (
          <ReportCardWrapper count={reportCount}>
            <ReportCard
              amount={dummyStaffCardDate.totalSales}
              description="totalSales"
            />
            <ReportCard
              amount={dummyStaffCardDate.totalPurchases}
              description="totalPurchases"
            />
            <ReportCard
              amount={dummyStaffCardDate.totalPaymentIn}
              description="totalPaymentsIn"
            />
            <ReportCard
              amount={dummyStaffCardDate.totalPaymentOut}
              description="totalPaymentsOut"
            />
            <ReportCard
              amount={dummyStaffCardDate.totalExpenses}
              description="totalExpense"
            />
            <ReportCard
              amount={dummyStaffCardDate.totalOtherIncome}
              description="totalOtherIncome"
            />
          </ReportCardWrapper>
        )}
        {!filtersReady ? (
          <NotFoundSection />
        ) : !isLoading && reportCount < 1 ? (
          <NotFoundSection />
        ) : (
          <StaffReportTable
            isLoading={isLoading}
            isFetchingNextPage={isFetchingNextPage}
            reportData={reportData}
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

function StaffReportTable({ reportData, isLoading, isFetchingNextPage, view }) {
  const { t } = useTranslation();

  const colCount = view === "parties" ? 4 : view === "inventory" ? 3 : 6;

  return (
    <Table>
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
          reportData?.map((row) => <PartyRow key={row.idx} row={row} />)
        ) : view === "inventory" ? (
          reportData?.map((row) => <InventoryRow key={row.idx} row={row} />)
        ) : (
          reportData?.map((row) => <TransactionRow key={row.idx} row={row} />)
        )}
        {isFetchingNextPage && <TableSkeleton row={5} col={colCount} />}
      </TableBody>
    </Table>
  );
}

function PartyRow({ row }) {
  const dateFormatter = useDateFormatter();
  const { t } = useTranslation();
  return (
    <TableRow>
      <TableCell>
        {row?.date ? dateFormatter(row.date) : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {row?.party_type ? t(row.party_type) : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.phone_number || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function InventoryRow({ row }) {
  const dateFormatter = useDateFormatter();
  return (
    <TableRow>
      <TableCell>
        {row?.date ? dateFormatter(row.date) : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>{row?.name || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>{row?.category || TABLE_FALLBACK_TEXT}</TableCell>
    </TableRow>
  );
}

function TransactionRow({ row }) {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const dateFormatter = useDateFormatter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();

  return (
    <TableRow>
      <TableCell>
        {row?.date ? dateFormatter(row.date) : TABLE_FALLBACK_TEXT}
      </TableCell>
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
    </TableRow>
  );
}

export { StaffReportSection };

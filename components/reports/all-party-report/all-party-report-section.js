import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";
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
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  partyKeys,
  usePartyCategories,
} from "@/features/parties/queries-mutations";
import { AllPartyPdf } from "./all-party-pdf";
import {
  useReportsAllParty,
  useReportsAllPartyOverview,
} from "@/features/reports/queries-mutations";
import { getReportsAllParty } from "@/features/reports/services";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { keepPreviousData } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

const ALlPartyReportSection = () => {
  const [search, setSearch] = useState("");
  const [dueType, setDueType] = useState("all");
  const [partyType, setPartyType] = useState("all");
  const [category, setCategory] = useState("all");
  const { t } = useTranslation();

  const debouncedSearch = useDebounce(search);

  const country = useUserCountry();

  const ALL_PARTY_COLUMN_MAP = [
    { column: "partyName", accessor: (value) => value?.name },
    {
      column: country?.code === "ph" ? "phoneNumber" : "contact",
      accessor: (value) => value?.phone_number,
    },
    {
      type: "amount",
      column: "receivable",
      accessor: (value) => (value?.amount > 0 ? value.amount : null),
    },
    {
      type: "amount",
      column: "payable",
      accessor: (value) => (value?.amount < 0 ? Math.abs(value.amount) : null),
    },
  ];

  const { data: partyCategories } = usePartyCategories();

  const { partyCategory } = useBusinessStore(
    useShallow((state) => ({
      partyCategory: state.settings.partySettings.partyCategory,
    })),
  );

  const selectedPartyName =
    partyCategories?.find((item) => item.idx === category)?.name ||
    t("allCategory");

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    party_type: partyType === "all" ? null : partyType,
    amount_type: dueType === "all" ? null : dueType,
    category: category === "all" ? null : category,
    ordering: "name",
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsAllParty({ ...filterObj }, { placeholderData: keepPreviousData });

  const { data: overview } = useReportsAllPartyOverview({ ...filterObj });
  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={partiesCount}
          title="allPartyReport"
          filterObj={filterObj}
          disabled={isLoading || partiesCount < 1}
          pdfProps={{
            totalEntries: partiesCount,
            partyType: t(
              partyTypes.find((type) => type.value === partyType)?.label ||
                "allType",
            ),
            dueType: t(
              partyAmountTypes.find((type) => type.value === dueType)?.label ||
                "allType",
            ),
            partyCategoryName: selectedPartyName,
            receivable: overview?.to_receive,
            payable: overview?.to_give,
          }}
          columnMap={ALL_PARTY_COLUMN_MAP}
          fetchFn={getReportsAllParty}
          querykeyFn={partyKeys.infiniteList}
          pdfComponent={AllPartyPdf}
        />
        <div className="flex flex-wrap items-start justify-start gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              size="slim"
              value={search}
              placeholder={`${t("search")}...`}
              onValueChange={(value) => setSearch(value)}
            />
          </div>
          <Select value={partyType} onValueChange={setPartyType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder={t("allParty")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItemWithItemText value="all">
                {t("allParty")}
              </SelectItemWithItemText>
              {partyTypes.map((partyType) => (
                <SelectItemWithItemText
                  key={partyType.value}
                  value={partyType.value}
                >
                  {t(partyType.label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <Select value={dueType} onValueChange={setDueType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder={t("dueType")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItemWithItemText value="all">
                {t("allDueTypes")}
              </SelectItemWithItemText>
              {partyAmountTypes.map((amountType) => (
                <SelectItemWithItemText
                  key={amountType.value}
                  value={amountType.value}
                >
                  {t(amountType.label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          {partyCategory && (
            <Select
              value={category}
              onValueChange={(value) => {
                setCategory(value);
              }}
            >
              <SelectTrigger intent="outline" className="max-w-[150px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="max-w-[200px]">
                <SelectItemWithItemText value="all">
                  {t("allCategories")}
                </SelectItemWithItemText>
                {partyCategories?.map(({ idx, name }) => (
                  <SelectItemWithItemText key={idx} value={idx}>
                    {name}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <ReportCardWrapper count={partiesCount}>
          <ReportCard
            amount={overview?.to_receive ?? 0}
            description="totalReceivables"
          />
          <ReportCard
            description="totalPayables"
            amount={Math.abs(overview?.to_give ?? 0)}
          />
        </ReportCardWrapper>
        {!isLoading && partiesCount < 1 ? (
          <NotFoundSection type="parties" title="noPartiesDataFound" />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("partyName")}</TableHead>
                <TableHead>
                  {country?.code === "ph" ? t("phoneNumber") : t("contact")}
                </TableHead>
                <TableHead>{t("receivable")}</TableHead>
                <TableHead>{t("payable")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={4} />
              ) : (
                partiesData?.map(
                  ({ idx, name, type, phone_number, amount, party_type }) => (
                    <AllPartiesReportTableRow
                      key={idx}
                      idx={idx}
                      name={name}
                      type={type}
                      phoneNumber={phone_number}
                      amount={amount}
                      partyType={party_type}
                    />
                  ),
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={4} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

function AllPartiesReportTableRow({
  idx,
  name,
  type,
  phoneNumber,
  amount,
  partyType,
}) {
  const router = useRouter();

  const currencyPositionFormatter = useCurrencyPositionFormatter();

  const isPermissionViewParty = useStaffPermissionCheck(
    partyType === "supplier" ? "view_supplier" : "view_customer",
  );

  return (
    <TableRow
      key={idx}
      className="cursor-pointer"
      onClick={() => {
        if (isPermissionViewParty) {
          router.push(`/parties/${idx}`);
        }
        mixpanel.trackViewTransactionDetail(type);
      }}
    >
      <TableCell>
        {name ? (
          <TextHoverCard className="max-w-[500px]" text={name} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>{phoneNumber || TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {Number(amount) > 0
          ? currencyPositionFormatter(amount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {Number(amount) < 0
          ? currencyPositionFormatter(Math.abs(amount ?? 0))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TableRow>
  );
}
const partyTypes = [
  {
    label: "customer",
    value: "customer",
  },
  {
    label: "supplier",
    value: "supplier",
  },
  {
    label: "others",
    value: "others",
  },
];

const partyAmountTypes = [
  {
    label: "receivable",
    value: "receivable",
  },
  {
    label: "payable",
    value: "payable",
  },
  {
    label: "settled",
    value: "settled",
  },
];

export { ALlPartyReportSection };

import { PdfIcon, UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";
import { HeadingLg } from "@/components/ui/typography";
import { DateRangeFilterWithTransactionTracking } from "@/components/date-range-filter";
import { TransactionNotFoundSection } from "../transaction-not-found";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButtonLink } from "@/components/ui/icon-button";
import { PaymentActions } from "./payment-actions";
import { AddPaymentDialog } from "./payment-dialogs";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { DateTooltip } from "@/components/date-tooltip";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { Dialog } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE_TRANS_KEY_MAPPING,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { TextHoverCard, RemarkHoverCard } from "@/components/hover-cards";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useDateRangeFilter } from "../../date-range-filter";
import { useTranslation } from "@/lib/next-i18next";

const PaymentSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const [selectedPaymentMode, setSelectedPaymentMode] = useState("all");
  const { data: paymentMethods } = usePaymentAccounts();

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      type,
      search: debouncedSearch,
      ordering: sortBy,
      from_account: selectedPaymentMode === "all" ? null : selectedPaymentMode,
      start_date: formatDateToISOWithTime(selectedDate.from),
      end_date: formatDateToISOWithTime(selectedDate.to, false),
    });

  const paymentsCount = data?.pages?.[0]?.count ?? 0;
  const paymentsData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: paymentsData?.length,
      totalDbRowCount: paymentsCount,
    });

  const isInitialFetch =
    data &&
    !debouncedSearch &&
    sortBy === sortByOptions[0].value &&
    selectedPaymentMode === "all" &&
    !selectedDate.from &&
    !selectedDate.to;

  return (
    <>
      {isInitialFetch && paymentsCount === 0 ? (
        <PaymentEmptySection type={type} />
      ) : (
        <div className="h-full pb-6">
          <div className="flex flex-col sm:flex-row justify-start sm:justify-between items=start sm:items-center pb-6 gap-y-2">
            <HeadingLg>
              {t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type])} ({paymentsCount})
            </HeadingLg>
            {!isCurrentBusinessArchived() && <AddPaymentDialog type={type} />}
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="w-full sm:max-w-80">
                <SearchInputWithTransactionTracking
                  size="slim"
                  value={search}
                  onValueChange={setSearch}
                  placeholder={`${t("searchFill", {
                    text: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]),
                  })}...`}
                />
              </div>
              <Select
                value={selectedPaymentMode}
                onValueChange={(paymentMode) => {
                  setSelectedPaymentMode(paymentMode);
                  mixpanel.trackViewTransactionFilters({ type, paymentMode });
                }}
              >
                <SelectTrigger
                  size="1"
                  intent="outline"
                  className="max-w-[200px]"
                  aria-description="Filter List Based on Payment Mode"
                >
                  <SelectValue placeholder={t("paymentMethods")} />
                </SelectTrigger>
                <SelectContent className="max-w-[250px]">
                  <SelectItemWithItemText value="all">
                    {t("allPaymentModes")}
                  </SelectItemWithItemText>
                  {paymentMethods?.map(({ idx, account_name }) => (
                    <SelectItemWithItemText key={idx} value={idx}>
                      {account_name}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>

              <DateRangeFilterWithTransactionTracking
                selected={selectedDate}
                onSelect={setSelectedDate}
              />
              <div className="md:ml-auto">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      aria-description="Sort List Based on Given Options"
                      size="2"
                      intent="outline"
                      iconStart={UnfoldIcon}
                    >
                      {t("sortBy")}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuRadioGroup
                      value={sortBy}
                      onValueChange={(value) => {
                        setSortBy(value);
                        mixpanel.trackViewTransactionFilters({
                          type,
                          sortBy: value,
                        });
                      }}
                    >
                      {sortByOptions.map(({ label, value }) => (
                        <DropdownMenuRadioItem
                          key={value}
                          value={value}
                          onSelect={() => {
                            mixpanel.trackViewTransactionAction({
                              type,
                              sort_by: value,
                            });
                          }}
                        >
                          {t(label)}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            {!isLoading && paymentsCount === 0 ? (
              <TransactionNotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("receiptNo")}</TableHead>
                    <TableHead>{t("partyName")}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("paymentMode")}</TableHead>
                    <TableHead>{t("amount")}</TableHead>
                    <TableHead>{t("remarks")}</TableHead>
                    <TableHead>{t("action")}</TableHead>
                    {!isCurrentBusinessArchived() && (
                      <TableHead>{t("action")}</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={7} />
                  ) : (
                    paymentsData?.map((payment) => (
                      <PaymentRow
                        payment={payment}
                        key={payment.idx}
                        type={type}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={7} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      )}
    </>
  );
};

const PaymentRow = ({ payment, type }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  const viewPermissionKey =
    type === "payment-in" ? "view_sale" : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          if (isPermissionViewSaleOrPurchase) {
            setIsPaymentDialogOpen(true);
          }
          mixpanel.trackViewTransactionDetail(type);
        }}
      >
        <TableCell>
          <div className="space-y-2">
            <span>
              {payment?.manual_number
                ? payment.manual_number
                : payment?.number
                  ? payment.number
                  : TABLE_FALLBACK_TEXT}
            </span>
            <ImageGridWithPreviews
              images={payment?.images?.map((data) => data?.image)}
            />
          </div>
        </TableCell>
        <TableCell className="max-w-[15rem]">
          {payment?.party_details?.name ?? TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          <DateTooltip date={payment.date} />
        </TableCell>
        <TableCell>
          {payment?.from_account_name ? (
            <TextHoverCard text={payment.from_account_name} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>{currencyFormatter(payment.total_amount ?? 0)}</TableCell>
        <TableCell>
          {payment?.note ? (
            <RemarkHoverCard remark={payment.note} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>

        {!isCurrentBusinessArchived() && (
          <TableCell
            className="flex gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {isPermissionViewSaleOrPurchase && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButtonLink
                    intent="ghost"
                    href={`/preview-invoice/${type}?invoiceId=${payment.idx}`}
                    onClick={() => {
                      mixpanel.trackViewTransactionAction({
                        type,
                        previewInvoice: true,
                      });
                    }}
                  >
                    <PdfIcon />
                  </IconButtonLink>
                </TooltipTrigger>
                <TooltipContent title="previewReceipt" />
              </Tooltip>
            )}
            <PaymentActions type={type} paymentDetails={payment} />
          </TableCell>
        )}
      </TableRow>
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <PaymentDialogContent type={type} isEditMode>
          <PaymentForm
            paymentDetails={payment}
            closeDialog={() => {
              setIsPaymentDialogOpen(false);
            }}
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

const PaymentEmptySection = ({ type }) => {
  const { t } = useTranslation();
  return (
    <Empty className="w-full pt-[88px] flex flex-col items-center justify-center gap-6">
      <span aria-hidden>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="200"
          height="226"
          fill="none"
          viewBox="0 0 200 226"
        >
          <path
            fill="url(#paint0_linear_3081_35597)"
            d="M100 213.302c55.228 0 100-44.907 100-100.302 0-55.394-44.772-100.3-100-100.3S0 57.605 0 113c0 55.395 44.772 100.302 100 100.302z"
          ></path>
          <g filter="url(#filter0_d_3081_35597)">
            <path
              fill="#fff"
              d="M157.333 70.205H42.667C38.985 70.205 36 73.2 36 76.892v140.422c0 3.693 2.985 6.686 6.667 6.686h114.666c3.682 0 6.667-2.993 6.667-6.686V76.892c0-3.693-2.985-6.687-6.667-6.687z"
            ></path>
          </g>
          <path
            fill="#D0D5DD"
            d="M86.667 90.266H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.797 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 107.65H52c-2.21 0-4 1.797-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 126.375H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 143.76H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 162.482H52c-2.21 0-4 1.797-4 4.012a4.007 4.007 0 004 4.013h34.667c2.209 0 4-1.797 4-4.013a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 179.867H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <g filter="url(#filter1_d_3081_35597)">
            <path
              fill="#98A2B3"
              d="M157.333 2H42.667C38.985 2 36 4.994 36 8.687v40.12c0 3.693 2.985 6.687 6.667 6.687h114.666c3.682 0 6.667-2.994 6.667-6.687V8.687C164 4.994 161.015 2 157.333 2z"
            ></path>
          </g>
          <path
            fill="#EAECF0"
            d="M86.667 16.71H52c-2.21 0-4 1.797-4 4.013a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#fff"
            d="M110.667 34.096H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <defs>
            <filter
              id="filter0_d_3081_35597"
              width="140"
              height="165.795"
              x="30"
              y="61.205"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <filter
              id="filter1_d_3081_35597"
              width="140"
              height="65.494"
              x="30"
              y="-7"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <linearGradient
              id="paint0_linear_3081_35597"
              x1="100"
              x2="100"
              y1="12.699"
              y2="213.302"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EAECF0"></stop>
              <stop offset="1" stopColor="#EAECF0"></stop>
            </linearGradient>
          </defs>
        </svg>
      </span>
      <div className="max-w-96">
        <EmptyTitle>
          {t("recordYourPaymentFill", {
            text: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]),
          })}
        </EmptyTitle>
        <EmptyDescription>
          {t("clickToAddPaymentButtonFill", {
            text: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]),
          })}
        </EmptyDescription>
        {!isCurrentBusinessArchived() && (
          <EmptyFooter>
            <AddPaymentDialog type={type} removeSaveAndNew />
          </EmptyFooter>
        )}
      </div>
    </Empty>
  );
};

const sortByOptions = [
  { label: "latest", value: "-date" },
  { label: "oldest", value: "date" },
  { label: "amountLowToHigh", value: "total_amount" },
  { label: "amountHighToLow", value: "-total_amount" },
];

export { PaymentSection };

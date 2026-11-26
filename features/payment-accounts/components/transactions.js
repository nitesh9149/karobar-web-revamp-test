import { NoResultsIcon, UnfoldIcon } from "@/components/icons";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm, HeadingSm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useRouter } from "next/router";
import React, { Fragment, useState } from "react";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";
import {
  AddOrReduceBalanceForm,
  BalanceDialogContent,
  TransferBalanceForm,
} from "./balance-form";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { cn, formatDateToISOWithTime } from "@/utils";
import {
  useSerialNumbers,
  useInfiniteTransactions,
} from "@/features/transaction/queries-mutations";
import { ImageGridWithPreviews } from "@/components/image-preview";
import {
  PaymentDialogContent,
  PaymentForm,
} from "@/components/sales/payment/payment-form";
import {
  DateRangeFilterWithTransactionTracking,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { Dialog, DialogContentBordered } from "@/components/ui/dialog";
import { DateTooltip } from "@/components/date-tooltip";
import { RemarkHoverCard } from "@/components/hover-cards";
import {
  INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING,
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { ExpenseDetailDialog } from "@/features/income-expense/components/expense/expense-detail-dialog";
import { useBusinessStore } from "@/stores/business";
import { INVOICE_TYPE_TITLE } from "@/components/sales/create-edit-invoice-form";
import { SalesDialogContent } from "@/components/sales/sales-invoices/sales-table";
import { TRANSACTION_PARTY_NAME_MAP } from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { usePaymentAccounts } from "../queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

const ALL_TRANSACTIONS = "all_transactions";

function Transactions() {
  const router = useRouter();
  const accountId = router.query.id;
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedRange, setSelectedRange] = useDateRangeFilter();

  const [transactionType, setTransactionType] = useState(ALL_TRANSACTIONS);
  const { data: paymentAccounts } = usePaymentAccounts();

  // If api call is made using default params then It would be true otherwise false
  const isDefaultParams =
    sortBy === sortByOptions[0].value &&
    !selectedRange.from &&
    !selectedRange.to &&
    transactionType === ALL_TRANSACTIONS &&
    debouncedSearch === "";

  const transactionsQuery = useInfiniteTransactions({
    isDefaultParams,
    from_account: accountId,
    search: debouncedSearch,
    ordering: sortBy,
    start_date: formatDateToISOWithTime(selectedRange.from),
    end_date: formatDateToISOWithTime(selectedRange.to, false),
    type: transactionType === ALL_TRANSACTIONS ? null : transactionType,
  });

  const showBalance = transactionsQuery.data?.pages?.[0]?.showBalance;
  const totalTransactionsCount = transactionsQuery.data?.pages?.[0]?.count ?? 0;
  const transactions =
    transactionsQuery.data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableRef, fetchMoreOnBottomReached] = useFetchNextDataOnBottomReached({
    fetchNextPage: transactionsQuery.fetchNextPage,
    isFetching: transactionsQuery.isFetching,
    totalDbRowCount: totalTransactionsCount,
    totalFetchedCount: transactions.length,
  });

  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();
  const transactionTypes = withoutHiddenTransactionTypes(
    getTransactionTypes(isPersonalFinance),
    hiddenTransactionTypes,
  );

  return isDefaultParams &&
    !transactionsQuery.isLoading &&
    totalTransactionsCount === 0 ? (
    <Empty className="flex flex-col items-center justify-center w-full h-full gap-6 py-10">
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
        <EmptyTitle>{t("noTransactionsFound")}</EmptyTitle>
        <EmptyDescription>{t("trySearchingForOtherKeywords")}</EmptyDescription>
      </div>
    </Empty>
  ) : (
    <Fragment>
      <div className="space-y-4">
        <HeadingSm>
          {t("transactionsActivity")} ({totalTransactionsCount})
        </HeadingSm>
        <div className="flex flex-wrap gap-3">
          <div className="w-full sm:max-w-[220px]">
            <SearchInputWithTransactionTracking
              size="slim"
              value={search}
              onValueChange={setSearch}
              placeholder={`${t("searchTransaction")}...`}
            />
          </div>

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

          <DateRangeFilterWithTransactionTracking
            side="left"
            selected={selectedRange}
            onSelect={setSelectedRange}
          />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="2"
                intent="outline"
                iconStart={UnfoldIcon}
                aria-description="Sort List Based on Given Options"
              >
                {t("sortBy")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {t(label)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {!transactionsQuery.isLoading && !transactions.length ? (
          <Empty className="flex items-center flex-col max-w-[400px]">
            <figure className="mb-2.5 mt-5">
              <NoResultsIcon />
            </figure>
            <EmptyTitle>{t("noTransactionsFound")}</EmptyTitle>
            <EmptyDescription>
              {t("trySearchingForOtherKeywords")}
            </EmptyDescription>
          </Empty>
        ) : (
          <Table
            ref={tableRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("type")}</TableHead>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("rec/paidAmount")}</TableHead>
                <TableHead>{t("balance")}</TableHead>
                <TableHead>{t("remarks")}</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {transactionsQuery.isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                transactions.map((transaction) => {
                  return (
                    <TransactionRow
                      showBalance={showBalance}
                      key={transaction.idx}
                      transaction={transaction}
                      paymentAccounts={paymentAccounts}
                    />
                  );
                })
              )}
              {transactionsQuery.isFetchingNextPage && (
                <TableSkeleton row={1} col={5} />
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </Fragment>
  );
}

function TransactionRow({ transaction, showBalance, paymentAccounts }) {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

  // legacy expenses carry no paid amount, so they show their total instead
  const partlyPaidTransactionTypes = [
    TRANSACTION_TYPE.sale,
    TRANSACTION_TYPE.saleReturn,
    TRANSACTION_TYPE.purchase,
    TRANSACTION_TYPE.purchaseReturn,
    TRANSACTION_TYPE.salesOrder,
    TRANSACTION_TYPE.purchaseOrder,
    ...(isPartyWiseExpenseEnabled ? [TRANSACTION_TYPE.expense] : []),
  ];
  const [open, setOpen] = useState(false);
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);

  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);

  const translatedTypeWithNo = useTranslatedTypeWithNumber()({
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });
  const currencyFormatter = useCurrencyPositionFormatter();

  const transactionTypes = [
    "account-opening-balance",
    "add-money",
    "reduce-money",
    "transfer-balance",
  ];

  const viewPermissionKey =
    transaction?.type === "sale" ||
    transaction?.type === "sale-return" ||
    transaction?.type === "estimate"
      ? "view_sale"
      : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );

  const viewPermissionKeyPayment =
    transaction?.type === "payment-in" ? "view_sale" : "view_purchase";

  const isPermissionViewPayment = useStaffPermissionCheck(
    viewPermissionKeyPayment,
  );

  const isPermissionEditDeleteTransactionAdjustment = useStaffPermissionCheck(
    "edit_delete_transaction_adjustment",
  );

  return (
    <Fragment>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          setOpen(true);
          mixpanel.trackViewTransactionDetail(transaction.type);
        }}
      >
        <TableCell className="break-words max-w-52">
          <div className="flex flex-col gap-1">
            <BodySm className="text-default">{translatedTypeWithNo}</BodySm>
            <p className="font-normal text-12 text-default-secondary">
              {transaction.type === "expense" && isPartyWiseExpenseEnabled
                ? transaction.party_details?.name && transaction?.category_name
                  ? `${transaction?.category_name} - ${transaction?.party_details?.name}`
                  : transaction?.category_name ||
                    transaction?.party_details?.name ||
                    t(TRANSACTION_PARTY_NAME_MAP[transaction.type]) ||
                    ""
                : transaction.party_details?.name ||
                  transaction?.category_name ||
                  t(TRANSACTION_PARTY_NAME_MAP[transaction.type]) ||
                  ""}
            </p>
            <ImageGridWithPreviews
              images={transaction.images.map((image) => image.image)}
            />
          </div>
        </TableCell>
        <TableCell>
          <DateTooltip date={transaction.date} />
        </TableCell>
        <TableCell>
          {currencyFormatter(
            partlyPaidTransactionTypes.includes(transaction.type)
              ? transaction.used_amount
              : transaction.total_amount,
          )}
        </TableCell>
        <TableCell
          className={
            showBalance
              ? cn(
                  transaction.from_account_net_balance < 0
                    ? "text-error-hover"
                    : "text-primary-hover",
                  transaction.from_account_net_balance === 0 && "text-default",
                )
              : ""
          }
        >
          {showBalance
            ? currencyFormatter(Math.abs(transaction.from_account_net_balance))
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.note ? (
            <RemarkHoverCard remark={transaction.note} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
      </TableRow>

      {transaction.type === TRANSACTION_TYPE.transferBalance &&
        isPermissionEditDeleteTransactionAdjustment && (
          <Dialog open={open} onOpenChange={setOpen}>
            <BalanceDialogContent
              title="transferBalance"
              hidden={deleteConfirmationDialogOpen}
            >
              <TransferBalanceForm
                editMode
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                afterSuccess={() => setOpen(false)}
                transactionIdx={transaction.idx}
                defaultValues={{
                  transferFrom: transaction.from_account,
                  transferTo: transaction.to_account,
                  totalAmount: Number(transaction.total_amount),
                  date: new Date(transaction.date),
                  remarks: transaction.note,
                  images: transaction.images,
                }}
              />
            </BalanceDialogContent>
          </Dialog>
        )}

      {[TRANSACTION_TYPE.addMoney, TRANSACTION_TYPE.reduceMoney].includes(
        transaction.type,
      ) &&
        isPermissionEditDeleteTransactionAdjustment && (
          <Dialog open={open} onOpenChange={setOpen}>
            <BalanceDialogContent
              hidden={deleteConfirmationDialogOpen}
              title={
                transaction.type === "add-money"
                  ? "addedMoneyDetail"
                  : "reducedMoneyDetail"
              }
            >
              <AddOrReduceBalanceForm
                editMode
                transactionIdx={transaction.idx}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                afterSuccess={() => setOpen(false)}
                adjustBalanceType={transaction.type}
                defaultValues={{
                  account: transaction.from_account,
                  totalAmount: Math.abs(transaction.total_amount),
                  date: new Date(transaction.date),
                  remarks: transaction.note,
                  images: transaction.images,
                }}
              />
            </BalanceDialogContent>
          </Dialog>
        )}

      {[TRANSACTION_TYPE.paymentIn, TRANSACTION_TYPE.paymentOut].includes(
        transaction.type,
      ) &&
        isPermissionViewPayment && (
          <Dialog open={open} onOpenChange={setOpen}>
            <PaymentDialogContent
              isEditMode
              type={transaction.type}
              hidden={deleteConfirmationDialogOpen}
            >
              <PaymentForm
                initialDisableField
                paymentDetails={transaction}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                closeDialog={() => setOpen(false)}
              />
            </PaymentDialogContent>
          </Dialog>
        )}

      {TRANSACTION_TYPE.expense === transaction.type &&
        isPartyWiseExpenseEnabled &&
        isPermissionViewIncomeExpense && (
          <ExpenseDetailDialog
            idx={transaction.idx}
            open={open}
            onOpenChange={setOpen}
          />
        )}

      {(TRANSACTION_TYPE.income === transaction.type ||
        (TRANSACTION_TYPE.expense === transaction.type &&
          !isPartyWiseExpenseEnabled)) &&
        isPermissionViewIncomeExpense && (
          <Dialog open={open} onOpenChange={setOpen}>
            <IncomeExpenseDialogContent
              type={transaction.type}
              title={t("editFill", {
                text: t(
                  INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[transaction.type],
                ),
              })}
              hidden={showPrefixDialog || deleteConfirmationDialogOpen}
            >
              <IncomeExpenseForm
                editMode={true}
                type={transaction.type}
                paymentMethods={paymentAccounts}
                expenseDetail={transaction}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                initialDisableField={true}
                // prevSerialNumber={data?.[transaction.type]}
                category={{
                  idx: transaction.category,
                  name: transaction.category_name,
                  type: transaction.type,
                }}
                showPrefixDialog={showPrefixDialog}
                togglePrefixDialog={setShowPrefixDialog}
                onSaveExpense={() => {
                  setOpen(false);
                }}
              />
            </IncomeExpenseDialogContent>
          </Dialog>
        )}

      {Object.keys(INVOICE_TYPE_TITLE).includes(transaction.type) &&
        isPermissionViewSaleOrPurchase && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContentBordered
              hidden={deleteConfirmationDialogOpen || hideSalesModal}
              className="max-w-[1100px] bg-background"
              title={
                t(INVOICE_TYPE_TITLE[transaction.type]) +
                " #" +
                (transaction.manual_number || transaction.number)
              }
              onEscapeKeyDown={(event) => {
                if (hideSalesModal) {
                  event.preventDefault();
                }
              }}
              headerClassName="bg-secondary"
            >
              <SalesDialogContent
                idx={transaction.idx}
                type={transaction.type}
                openDeleteModal={deleteConfirmationDialogOpen}
                setOpenDeleteModal={setDeleteConfirmationDialogOpen}
                afterSuccess={() => {
                  setOpen(false);
                }}
                onImagePreview={(value) => {
                  setHideSalesModal(value);
                }}
              />
            </DialogContentBordered>
          </Dialog>
        )}
    </Fragment>
  );
}

export function getTransactionTypes(isPersonalFinance) {
  const transactionTypes = [
    { label: "allTransactions", value: ALL_TRANSACTIONS },
    isPersonalFinance ? null : { label: "sales", value: "sale" },
    isPersonalFinance ? null : { label: "purchase", value: "purchase" },
    { label: "income", value: "income" },
    { label: "paymentIn", value: "payment-in" },
    { label: "paymentOut", value: "payment-out" },
    isPersonalFinance ? null : { label: "salesReturn", value: "sale-return" },
    isPersonalFinance
      ? null
      : { label: "purchaseReturn", value: "purchase-return" },
    { label: "expense", value: "expense" },
    { label: "addMoney", value: "add-money" },
    { label: "salesOrder", value: "sales-order" },
    { label: "purchaseOrder", value: "purchase-order" },
    { label: "reduceMoney", value: "reduce-money" },
    { label: "transferBalance", value: "transfer-balance" },
  ];

  if (isPersonalFinance) {
    // filter out the null
    return transactionTypes.filter(Boolean);
  }
  return transactionTypes;
}

const sortByOptions = [
  {
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
  },
  {
    label: "amountLowToHigh",
    value: "total_amount",
  },
  {
    label: "amountHighToLow",
    value: "-total_amount",
  },
];

export { Transactions };

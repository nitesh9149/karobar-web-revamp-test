import React, { Fragment, useState } from "react";
import { BodySm, BodyXs, HeadingLg } from "@/components/ui/typography";
import { NoResultsIcon, PlusIcon, UnfoldIcon } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
} from "@/components/ui/dropdown-menu";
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
import { Badge } from "@/components/ui/badge";
import { ExpandableSearch } from "@/components/expandable-search";
import { DateTooltip } from "@/components/date-tooltip";
import { RemarkHoverCard } from "@/components/hover-cards";
import { useRouter } from "next/router";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { useDebounce } from "@/hooks/use-debounce";
import {
  cn,
  debounceMixpanelTracking,
  getTransactionStatusTransKey,
  isCurrentBusinessArchived,
} from "@/utils";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { ExpenseDetailDialog } from "@/features/income-expense/components/expense/expense-detail-dialog";
import { usePartyDetail } from "../queries-mutations";
import {
  PaymentForm,
  PaymentDialogContent,
  PAYMENT_TYPE,
} from "@/components/sales/payment/payment-form";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import {
  PartyOpeningBalanceDialogContent,
  PartyOpeningBalanceForm,
} from "./party-opening-balance";
import { useBusinessStore } from "@/stores/business";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { SalesDialogContent } from "@/components/sales/sales-invoices/sales-table";
import { INVOICE_TYPE_TITLE } from "@/components/sales/create-edit-invoice-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";
import {
  PartyAdjustBalanceDialogContent,
  PartyAdjustBalanceForm,
} from "./party-adjust-balance";
import {
  TRANSACTION_TYPE,
  TRANSACTION_STATUS,
  TRANSACTION_STATUS_BADGE_INTENT_MAPPING,
} from "@/features/transaction/constants";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";

const ALL_TRANSACTIONS = "all_transactions";

const debouncedTrackTransactionByParty = debounceMixpanelTracking(
  ({ value }) => {
    // value must be defined in order to emit a search event
    if (value) {
      mixpanel.trackSearchTransactionByParty();
    }
  },
);

function PartiesRelatedTransactions({ partyType }) {
  const router = useRouter();
  const partyId = router.query.id;
  const { t } = useTranslation();

  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();
  const filterByOptions = withoutHiddenTransactionTypes(
    getFilterByOptions(isPartyWiseExpenseEnabled),
    hiddenTransactionTypes,
  );

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const [filterBy, setFilterBy] = useState(ALL_TRANSACTIONS);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const isDefaultParams =
    debouncedQuery === "" &&
    sortBy === sortByOptions[0].value &&
    filterBy === ALL_TRANSACTIONS;

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      search: debouncedQuery,
      party: partyId,
      ordering: sortBy,
      type: filterBy === ALL_TRANSACTIONS ? null : filterBy,
      isDefaultParams,
    });

  const showBalance = data?.pages?.[0]?.showBalance;
  const totalTransactionsCount = data?.pages?.[0]?.count ?? 0;
  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableRef, fetchMoreOnBottomReached] = useFetchNextDataOnBottomReached({
    fetchNextPage,
    isFetching,
    totalDbRowCount: totalTransactionsCount,
    totalFetchedCount: transactions.length,
  });

  const isPermissionViewParty = useStaffPermissionCheck(`view_${partyType}`);

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3">
          <HeadingLg>
            {t("transactions")} ({totalTransactionsCount})
          </HeadingLg>
          <div className="flex-grow" />
          <ExpandableSearch
            value={query}
            onChange={(value) => {
              setQuery(value);
              debouncedTrackTransactionByParty({ value });
            }}
          />
          {isPersonalFinance ? (
            <Fragment>
              <PaymentDialog type={PAYMENT_TYPE.paymentIn}>
                <Button
                  size="2"
                  iconStart={PaymentInIcon}
                  onClick={() => {
                    mixpanel.trackTransactionCTA({
                      isBtn: true,
                      type: TRANSACTION_TYPE.paymentIn,
                    });
                  }}
                >
                  {t("paymentIn")}
                </Button>
              </PaymentDialog>

              <PaymentDialog type={PAYMENT_TYPE.paymentOut}>
                <Button
                  size="2"
                  intent="secondary"
                  iconStart={PaymentOutIcon}
                  onClick={() => {
                    mixpanel.trackTransactionCTA({
                      isBtn: true,
                      type: TRANSACTION_TYPE.paymentOut,
                    });
                  }}
                >
                  {t("paymentOut")}
                </Button>
              </PaymentDialog>
            </Fragment>
          ) : (
            <Fragment>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button iconStart={UnfoldIcon} size="2" intent="outline">
                    {t("sort")}
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent>
                  <DropdownMenuLabel>{t("sortBy")}</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={sortBy}
                    onValueChange={setSortBy}
                  >
                    {sortByOptions.map(({ label, value }) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {t(label)}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>

                  <DropdownMenuLabel>{t("filterBy")}</DropdownMenuLabel>

                  <DropdownMenuRadioGroup
                    value={filterBy}
                    onValueChange={(value) => {
                      setFilterBy(value);
                      mixpanel.trackFilterTransactionByType(value);
                    }}
                  >
                    {filterByOptions.map(({ label, value }) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {t(label)}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              {!isCurrentBusinessArchived() && (
                <AddTransactionDropdownMenu party>
                  <Button iconStart={PlusIcon} size="2">
                    {t("addTransaction")}
                  </Button>
                </AddTransactionDropdownMenu>
              )}
            </Fragment>
          )}
        </div>

        {!isLoading && !transactions?.length ? (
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
                <TableHead>{t("total")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("balance")}</TableHead>
                <TableHead>{t("remarks")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton row={5} col={6} />
              ) : (
                transactions?.map((transaction) => (
                  <PartyTransactionRow
                    showBalance={showBalance}
                    isFetching={isFetching}
                    partyType={partyType}
                    key={transaction.idx}
                    transaction={transaction}
                    partyId={partyId}
                    isPermissionViewParty={isPermissionViewParty}
                  />
                ))
              )}
              {isFetchingNextPage && <TableSkeleton row={2} col={6} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function PartyTransactionRow({
  showBalance,
  partyType,
  transaction,
  partyId,
  isPermissionViewParty,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();

  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);
  const [hideDialogOnImagePreview, setHideDialogOnImagePreview] =
    useState(false);
  const hasManagePartyAdjustmentPerm = useStaffPermissionCheck(
    "manage_party_adjustment",
  );

  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

  const translatedTypeWithNumber = useTranslatedTypeWithNumber()({
    party: true,
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });

  const {
    party_net_balance,
    used_amount,
    total_amount,
    type,
    date,
    note,
    balance_amount,
    images,
    party,
    party_details,
    current_party_balance,
  } = transaction;

  const statusTransKey = getTransactionStatusTransKey(
    total_amount,
    used_amount,
  );

  // An order has no paid / unpaid status; it shows what is still due after
  // its advance, or nothing once fully paid.
  const isOrder =
    type === TRANSACTION_TYPE.salesOrder ||
    type === TRANSACTION_TYPE.purchaseOrder;
  const orderDueAmount =
    Math.abs(Number(total_amount) || 0) - Math.abs(Number(used_amount) || 0);

  const viewPermissionKey =
    transaction?.type === "sale" ||
    transaction?.type === "sale-return" ||
    transaction?.type === "estimate" ||
    transaction?.type === TRANSACTION_TYPE.deliveryNote ||
    transaction?.type === TRANSACTION_TYPE.salesOrder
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

  return (
    <Fragment>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          setOpen(true);
          mixpanel.trackViewTransactionDetail(transaction.type);
        }}
      >
        <TableCell>
          <div className="flex flex-col gap-1">
            <BodySm>{translatedTypeWithNumber}</BodySm>
            <ImageGridWithPreviews
              images={images.map((image) => image.image)}
            />
          </div>
        </TableCell>
        <TableCell>
          <DateTooltip date={new Date(date)} />
        </TableCell>
        <TableCell>{currencyFormatter(Math.abs(total_amount))}</TableCell>
        <TableCell>
          {[
            TRANSACTION_TYPE.addBalance,
            TRANSACTION_TYPE.reduceBalance,
            TRANSACTION_TYPE.partyOpeningBalance,
            TRANSACTION_TYPE.paymentIn,
            TRANSACTION_TYPE.paymentOut,
            TRANSACTION_TYPE.quotation,
            TRANSACTION_TYPE.deliveryNote,
          ].includes(type) ? (
            TABLE_FALLBACK_TEXT
          ) : isOrder ? (
            orderDueAmount > 0 ? (
              <BodyXs>
                {`${currencyFormatter(orderDueAmount)} ${t("due")}`}
              </BodyXs>
            ) : (
              TABLE_FALLBACK_TEXT
            )
          ) : (
            <div className="space-y-1.5">
              <Badge
                size="1"
                intent={TRANSACTION_STATUS_BADGE_INTENT_MAPPING[statusTransKey]}
              >
                {t(statusTransKey)}
              </Badge>
              {statusTransKey === TRANSACTION_STATUS.partial && (
                <BodyXs>
                  {`${currencyFormatter(balance_amount)} ${t("unpaid")}`}
                </BodyXs>
              )}
            </div>
          )}
        </TableCell>
        <TableCell
          className={
            showBalance
              ? cn(
                  TRANSACTION_TYPE.saleReturn === transaction.type ||
                    TRANSACTION_TYPE.purchase === transaction.type ||
                    party_net_balance < 0
                    ? "text-error-hover"
                    : "",
                  "text-error-hover",
                  party_net_balance === 0 && "text-default",
                  party_net_balance > 0 && "text-primary-hover",
                )
              : ""
          }
        >
          {showBalance
            ? currencyFormatter(Math.abs(party_net_balance))
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {note ? <RemarkHoverCard remark={note} /> : TABLE_FALLBACK_TEXT}
        </TableCell>
      </TableRow>

      {TRANSACTION_TYPE.partyOpeningBalance === transaction.type &&
        isPermissionViewParty && (
          <Dialog open={open} onOpenChange={setOpen}>
            <PartyOpeningBalanceDialogContent
              hidden={deleteConfirmationDialogOpen}
            >
              <PartyOpeningBalanceForm
                initialDisabledView
                date={transaction.date}
                balance={transaction.total_amount}
                partyType={partyType}
                partyName={transaction.party_details.name}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                afterSuccess={() => setOpen(false)}
              />
            </PartyOpeningBalanceDialogContent>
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
                initialDisableField={true}
                paymentDetails={transaction}
                closeDialog={() => setOpen(false)}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
              />
            </PaymentDialogContent>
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
                partyId={partyId}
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

      {[TRANSACTION_TYPE.reduceBalance, TRANSACTION_TYPE.addBalance].includes(
        type,
      ) &&
        hasManagePartyAdjustmentPerm && (
          <Dialog open={open} onOpenChange={setOpen}>
            <PartyAdjustBalanceDialogContent
              hidden={deleteConfirmationDialogOpen || hideDialogOnImagePreview}
            >
              <PartyAdjustBalanceForm
                editMode
                idx={transaction.idx}
                partyId={party}
                partyName={party_details?.name}
                partyBalance={current_party_balance}
                setHideDialogOnImagePreview={setHideDialogOnImagePreview}
                initialValues={{
                  remarks: note,
                  asOfDate: date,
                  adjustmentType: type,
                  adjustmentAmount: total_amount,
                  imageData: {
                    images: transaction.images ?? [],
                  },
                }}
                afterSuccess={() => setOpen(false)}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
              />
            </PartyAdjustBalanceDialogContent>
          </Dialog>
        )}
    </Fragment>
  );
}

export { PartiesRelatedTransactions };

// datas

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
    value: "abs_total_amount",
  },
  {
    label: "amountHighToLow",
    value: "-abs_total_amount",
  },
];

// legacy expenses have no party, so filtering a party's list by expense only
// makes sense where party-wise expense is enabled
function getFilterByOptions(isPartyWiseExpenseEnabled) {
  return [
    { label: "allTransactions", value: ALL_TRANSACTIONS },
    { label: "sales", value: "sale" },
    { label: "purchase", value: "purchase" },
    { label: "paymentIn", value: "payment-in" },
    { label: "paymentOut", value: "payment-out" },
    { label: "salesReturn", value: "sale-return" },
    { label: "purchaseReturn", value: "purchase-return" },
    ...(isPartyWiseExpenseEnabled
      ? [{ label: "expense", value: TRANSACTION_TYPE.expense }]
      : []),
    { label: "quotation", value: "estimate" },
    { label: "salesOrder", value: TRANSACTION_TYPE.salesOrder },
    { label: "purchaseOrder", value: TRANSACTION_TYPE.purchaseOrder },
    { label: "deliveryNote", value: TRANSACTION_TYPE.deliveryNote },
    { label: "addBalance", value: TRANSACTION_TYPE.addBalance },
    { label: "reduceBalance", value: TRANSACTION_TYPE.reduceBalance },
  ];
}

const PaymentInIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 16 16"
  >
    <path
      fill="#fff"
      stroke="currentColor"
      strokeWidth="2"
      d="M11.667 13H13v.666H3.334A.335.335 0 0 1 3 13.332V8.333h8.666c-.354 0-.692.14-.942.39l.694.695-.694-.694c-.25.25-.39.589-.39.943v2A1.333 1.333 0 0 0 11.666 13z"
    ></path>
    <mask id="path-2-inside-1_13083_7186" fill="#fff">
      <path d="M12 10h2v1.333h-2zM3 6.667h9.667V5a.333.333 0 0 0-.334-.333h-2.315L8.625 5.78a1 1 0 0 1-1.249 0L5.982 4.668H3a1 1 0 0 0 0 2z"></path>
    </mask>
    <path
      fill="#3AB98D"
      d="M12 10h2v1.333h-2zM3 6.667h9.667V5a.333.333 0 0 0-.334-.333h-2.315L8.625 5.78a1 1 0 0 1-1.249 0L5.982 4.668H3a1 1 0 0 0 0 2z"
    ></path>
    <path
      fill="currentColor"
      d="M12 10V4.667H6.667V10zm2 0h5.333V4.667H14zm0 1.333v5.333h5.333v-5.333zm-2 0H6.667v5.333H12zm.667-4.667V12H18V6.667zm-2.649-2V-.667h-1.87L6.687.501zM8.625 5.782l3.33 4.166v-.001zm-1.249 0L4.044 9.947l.009.007zM5.982 4.668 9.314.502 7.854-.667H5.981v5.333zM12 15.332h2V4.666h-2zM8.667 10v1.333h10.666V10zM14 6h-2v10.666h2zm3.333 5.333V10H6.667v1.333zM3 12h9.667V1.333H3zm15-5.333V5H7.333v1.667zM18 5A5.67 5.67 0 0 0 16.34.993L8.798 8.535A5 5 0 0 1 7.333 5zM16.34.993a5.67 5.67 0 0 0-4.007-1.66V10a5 5 0 0 1-3.535-1.465zm-4.007-1.66h-2.315V10h2.315zM6.687.501 5.294 1.616l6.662 8.33 1.393-1.114L6.687.502zM5.295 1.615A4.33 4.33 0 0 1 7.996.667l.009 10.666a6.33 6.33 0 0 0 3.95-1.386zM7.996.667a4.33 4.33 0 0 1 2.704.944L4.053 9.953a6.34 6.34 0 0 0 3.952 1.38zm2.712.95L9.314.502 2.65 8.831l1.394 1.115zM5.982-.667H3V10h2.982zM3-.667C1.32-.667-.29 0-1.478 1.188l7.542 7.543A4.33 4.33 0 0 1 3 10zm-4.478 1.855a6.33 6.33 0 0 0-1.855 4.479H7.333a4.33 4.33 0 0 1-1.269 3.064zm-1.855 4.479c0 1.68.667 3.29 1.855 4.478l7.542-7.543a4.33 4.33 0 0 1 1.27 3.065zm1.855 4.478A6.33 6.33 0 0 0 3 12V1.333c1.15 0 2.251.457 3.064 1.27z"
      mask="url(#path-2-inside-1_13083_7186)"
    ></path>
    <mask id="path-4-inside-2_13083_7186" fill="#fff">
      <path d="M7.792 5.26a.335.335 0 0 0 .417 0l1.666-1.333a.333.333 0 1 0-.416-.52l-1.125.9v-2.64a.333.333 0 1 0-.667 0v2.64l-1.125-.9a.334.334 0 1 0-.417.52z"></path>
    </mask>
    <path
      fill="currentColor"
      d="M7.792 5.26a.335.335 0 0 0 .417 0l1.666-1.333a.333.333 0 1 0-.416-.52l-1.125.9v-2.64a.333.333 0 1 0-.667 0v2.64l-1.125-.9a.334.334 0 1 0-.417.52z"
    ></path>
    <path
      fill="currentColor"
      d="M7.792 5.26 4.46 9.427l.005.004.006.004 3.32-4.173zm.417 0 3.32 4.174.005-.004.006-.005L8.21 5.26zm1.666-1.333 3.332 4.165zm-.416-.52L6.126-.759 9.46 3.407zm-1.125.9H3v11.1l8.666-6.936zM8 1.333V-4zm-.333 2.974L4.334 8.47 13 15.406v-11.1zm-1.125-.9L9.874-.759h-.001L6.542 3.405zm-.417.52L9.456-.237l-3.33 4.166zM4.472 9.434A5.67 5.67 0 0 0 8 10.667V0c1.13 0 2.227.383 3.112 1.087zM8 10.667a5.67 5.67 0 0 0 3.529-1.233l-6.64-8.347A5 5 0 0 1 8 0zm3.54-1.242 1.667-1.333-6.663-8.33-1.667 1.334zm1.668-1.334a5.67 5.67 0 0 0 2.091-3.8L4.697 3.116A5 5 0 0 1 6.543-.237zm2.091-3.8A5.67 5.67 0 0 0 14.091.127L5.763 6.791a5 5 0 0 1-1.066-3.676L15.3 4.292zM14.091.127a5.67 5.67 0 0 0-3.8-2.091l-1.174 10.6a5 5 0 0 1-3.353-1.845zm-3.8-2.091A5.67 5.67 0 0 0 6.127-.758l6.665 8.329a5 5 0 0 1-3.675 1.065l1.176-10.601zM6.127-.758l-1.125.9 6.665 8.329 1.125-.9zm7.54 5.065v-2.64H3v2.64zm0-2.64a5.67 5.67 0 0 0-1.659-4.007L4.465 5.202A5 5 0 0 1 3 1.667zM12.008-2.34A5.67 5.67 0 0 0 8-4V6.667a5 5 0 0 1-3.535-1.465zM8-4a5.67 5.67 0 0 0-4.007 1.66l7.543 7.542A5 5 0 0 1 8 6.667zM3.993-2.34a5.67 5.67 0 0 0-1.66 4.007H13a5 5 0 0 1-1.464 3.535zm-1.66 4.007v2.64H13v-2.64zM11 .143l-1.125-.9L3.21 7.57l1.125.9zM9.873-.76a5.67 5.67 0 0 0-4.166-1.206l1.18 10.601A5 5 0 0 1 3.21 7.572l6.662-8.33zM5.707-1.965a5.67 5.67 0 0 0-3.8 2.093l8.331 6.662a5 5 0 0 1-3.352 1.846zM1.907.128A5.67 5.67 0 0 0 .702 4.294l10.602-1.18a5 5 0 0 1-1.065 3.676zM.702 4.294a5.67 5.67 0 0 0 2.093 3.799l6.662-8.33a5 5 0 0 1 1.847 3.351L.7 4.294zm2.093 3.799 1.667 1.333 6.662-8.33L9.456-.239l-6.662 8.33z"
      mask="url(#path-4-inside-2_13083_7186)"
    ></path>
  </svg>
);

function PaymentOutIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        fill="currentColor"
        d="M13.667 7.333H3a1.65 1.65 0 01-1-.342v6.342a1.335 1.335 0 001.333 1.333h10.334a.333.333 0 00.333-.333V12h-2.333a.333.333 0 01-.334-.334v-2a.333.333 0 01.334-.333H14V7.667a.333.333 0 00-.333-.334z"
      ></path>
      <path
        fill="currentColor"
        d="M12 10h2v1.333h-2V10zM3 6.667h9.667V5a.333.333 0 00-.334-.333H9V5a1 1 0 01-2 0v-.333H3a1 1 0 000 2z"
      ></path>
      <path
        fill="currentColor"
        d="M6.542 3.26l1.125-.9V5a.333.333 0 10.667 0V2.36l1.125.9a.333.333 0 10.416-.52L8.21 1.405a.335.335 0 00-.417 0L6.125 2.739a.334.334 0 00.417.521z"
      ></path>
    </svg>
  );
}

function PaymentDialog({ type, children }) {
  const router = useRouter();
  const partyId = router.query.id;
  const [open, setOpen] = useState(false);
  const { data: partyDetails } = usePartyDetail(partyId);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <PaymentDialogContent type={type}>
        <PaymentForm
          paymentDetails={{
            party: partyDetails?.idx,
            party_details: {
              name: partyDetails?.name,
              balance: partyDetails?.balance || 0,
            },
          }}
          closeDialog={() => setOpen(false)}
        />
      </PaymentDialogContent>
    </Dialog>
  );
}

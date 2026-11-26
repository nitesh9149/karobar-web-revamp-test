import { DateTooltip } from "@/components/date-tooltip";
import { ExpandableSearch } from "@/components/expandable-search";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm, BodyXs, HeadingLg } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInfiniteInventoryTransactionList } from "@/query-mutations/inventory";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";
import { TableEmptySection } from "./table-empty";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { useDebounce } from "@/hooks/use-debounce";
import { Badge } from "@/components/ui/badge";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { StockDialogContent, StockForm } from "./stock-form-dialog";
import { Dialog, DialogContentBordered } from "@/components/ui/dialog";
import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnfoldIcon } from "@/components/icons";
import { ItemOperationDropdown } from "./item-detail-operations";
import { TRANSACTION_PARTY_NAME_MAP } from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { SalesDialogContent } from "@/components/sales/sales-invoices/sales-table";
import { INVOICE_TYPE_TITLE } from "@/components/sales/create-edit-invoice-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";

export function ItemActivityTabbedView({ item }) {
  const router = useRouter();
  const { t } = useTranslation();
  const itemId = router.query.id;
  const [search, setSearch] = useState("");
  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();
  const filterOptions = withoutHiddenTransactionTypes(
    itemActivityFilterOptions,
    hiddenTransactionTypes,
  );
  const [filter, setFilter] = useState(itemActivityFilterOptions[0].value);
  const [sortBy, setSortBy] = useState(itemActivitySortOptions[0].value);
  const debouncedSearch = useDebounce(search);

  const isDefaultParams =
    debouncedSearch == "" &&
    filter === itemActivityFilterOptions[0].value &&
    sortBy === itemActivitySortOptions[0].value;

  const {
    data: transactions,
    isLoading,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteInventoryTransactionList({
    isDefaultParams,
    itemId,
    show_quotations: true,
    q: debouncedSearch,
    type: filter === "all" ? "" : filter,
    ordering: sortBy,
  });

  const showQuantity = transactions?.pages?.[0]?.showQuantity;
  const transactionsCount = transactions?.pages?.[0]?.count ?? 0;
  const transactionsData = transactions?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionsData?.length,
      totalDbRowCount: transactionsCount,
    });

  const isInitialFetch = transactions && isDefaultParams;
  return (
    <div>
      <div className="flex items-center pb-6">
        <HeadingLg>
          {t("itemActivity")} ({transactionsCount ?? 0})
        </HeadingLg>
        {isLoading ? (
          <div className="ml-auto flex gap-x-3">
            <Skeleton className="w-[34px] h-8 rounded-4" />
            <Skeleton className="w-[124px] h-8 rounded-4" />
          </div>
        ) : (
          <div className="ml-auto flex gap-x-3">
            {isInitialFetch && transactionsCount === 0 ? null : (
              <>
                <ExpandableSearch value={search} onChange={setSearch} />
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
                      {itemActivitySortOptions.map(({ label, value }) => (
                        <DropdownMenuRadioItem key={value} value={value}>
                          {t(label)}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>{t("filterBy")}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={filter}
                      onValueChange={setFilter}
                    >
                      {filterOptions.map(({ label, value }) => (
                        <DropdownMenuRadioItem key={value} value={value}>
                          {t(label)}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
            {!isCurrentBusinessArchived() && (
              <ItemOperationDropdown item={item} />
            )}
          </div>
        )}
      </div>
      {!isLoading && transactionsCount < 1 ? (
        <TableEmptySection
          hideDescription
          title={t(
            isInitialFetch && transactionsCount === 0
              ? "itemActivity"
              : "results",
          )}
        />
      ) : (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[650px] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>{t("type")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("change")}</TableHead>
              {item?.item_type === "product" && (
                <TableHead>{t("quantity")}</TableHead>
              )}
              <TableHead className="text-center">{t("remarks")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={item?.item_type === "product" ? 5 : 4} />
            ) : (
              transactionsData?.map((transaction) => {
                return (
                  <TransactionRow
                    showQuantity={showQuantity}
                    key={transaction.idx}
                    transaction={transaction}
                    item={item}
                  />
                );
              })
            )}
            {isFetchingNextPage && (
              <TableSkeleton col={item?.item_type === "product" ? 5 : 4} />
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

const TransactionRow = ({ transaction, item, showQuantity }) => {
  const { t } = useTranslation();
  const quantityFormatter = useQuantityFormatter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const [isSalesOpen, setSalesOpen] = useState(false);
  const [isAddReduceStockDialogOpen, setAddStockDialogOpen] = useState(false);
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);

  const onDeleteSuccess = () => {
    setAddStockDialogOpen(false);
    setDeleteConfirmationDialogOpen(false);
  };

  const formattedNetQuantity = quantityFormatter(
    transaction?.net_quantity ?? 0,
  );

  // Delivery notes and orders, like quotations, record no stock movement: their
  // quantity is shown plain, with no direction sign or in/out colour.
  const isNonStockMovement = NON_STOCK_MOVEMENT_TYPES.includes(
    transaction?.type,
  );

  const viewPermissionKey =
    transaction?.type === "sale" ||
    transaction?.type === "sale-return" ||
    transaction?.type === "estimate" ||
    transaction?.type === "delivery-note" ||
    transaction?.type === "sales-order"
      ? "view_sale"
      : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          mixpanel.trackViewItemTransaction(transaction.type);

          transaction.type === "add" || transaction.type === "reduce"
            ? setAddStockDialogOpen(true)
            : transaction?.type === "sale" ||
                transaction?.type === "sale-return" ||
                transaction?.type === "purchase" ||
                transaction?.type === "estimate" ||
                transaction?.type === "purchase-return" ||
                transaction?.type === "delivery-note" ||
                transaction?.type === "sales-order" ||
                transaction?.type === "purchase-order"
              ? setSalesOpen(true)
              : null;
        }}
      >
        <TableCell className="min-w-20">
          <div className="space-y-1">
            <BodySm className="text-default">
              {translateTypeWithNumber({
                type: transaction.type,
                number: transaction.number,
                manualNumber: transaction.manual_number,
              })}
            </BodySm>
            <BodyXs className="capitalize">
              <TextHoverCard
                text={
                  transaction?.party_name
                    ? transaction.party_name
                    : t(TRANSACTION_PARTY_NAME_MAP[transaction.type]) || ""
                }
              />
            </BodyXs>
            {transaction?.images?.length > 0 ? (
              <ImageGridWithPreviews
                images={transaction.images.map((image) => image.image)}
              />
            ) : null}
          </div>
        </TableCell>
        <TableCell className="min-w-28">
          <DateTooltip date={transaction.date} />
        </TableCell>
        <TableCell className="min-w-28">
          <p
            className={cn(
              "capitalize text-14 font-medium",
              isNonStockMovement
                ? "text-default"
                : transaction?.type === "reduce" ||
                    transaction?.type === "sale" ||
                    transaction?.type === "purchase-return"
                  ? "text-secondary-hover"
                  : "text-primary-hover",
            )}
          >
            <span>
              {isNonStockMovement
                ? null
                : transaction?.type === "reduce" ||
                    transaction?.type === "sale" ||
                    transaction?.type === "purchase-return"
                  ? "-"
                  : "+"}{" "}
            </span>
            <span>
              {quantityFormatter(transaction.quantity ?? 0)}{" "}
              {transaction?.unit_title}
            </span>
          </p>
        </TableCell>
        {item?.item_type === "product" && (
          <TableCell className="min-w-28">
            {showQuantity ? (
              <Badge
                intent={
                  isNonStockMovement && transaction?.net_quantity === 0
                    ? "neutralSoft"
                    : transaction?.net_quantity > 0
                      ? "primarySoft"
                      : "errorSoft"
                }
              >
                {/* removed negative sign */}
                {formattedNetQuantity.toString().replace(/^-/, "")}{" "}
                {transaction?.primary_unit_title}
              </Badge>
            ) : (
              TABLE_FALLBACK_TEXT
            )}
          </TableCell>
        )}
        <TableCell className="text-center max-w-48">
          {transaction?.note ? (
            <RemarkHoverCard className="max-w-48" remark={transaction.note} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
      </TableRow>
      <Dialog
        open={isAddReduceStockDialogOpen}
        onOpenChange={setAddStockDialogOpen}
      >
        <StockDialogContent
          title={t("editStock")}
          hidden={deleteConfirmationDialogOpen}
        >
          <StockForm
            type={transaction.type}
            isEditMode
            item={item}
            onDeleteSuccess={onDeleteSuccess}
            initialValues={transaction}
            onClose={() => setAddStockDialogOpen(false)}
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
          />
        </StockDialogContent>
      </Dialog>
      {isPermissionViewSaleOrPurchase && (
        <Dialog open={isSalesOpen} onOpenChange={setSalesOpen}>
          <DialogContentBordered
            hidden={deleteConfirmationDialogOpen || hideSalesModal}
            className="max-w-[1100px] bg-background"
            title={
              t(INVOICE_TYPE_TITLE[transaction?.type]) +
              " #" +
              (transaction.manual_number || transaction?.number)
            }
            headerClassName="bg-secondary rounded-tl-4 rounded-tr-4"
            onEscapeKeyDown={(event) => {
              if (hideSalesModal) {
                event.preventDefault();
              }
            }}
          >
            <SalesDialogContent
              idx={transaction.transaction}
              type={transaction.type}
              openDeleteModal={deleteConfirmationDialogOpen}
              setOpenDeleteModal={setDeleteConfirmationDialogOpen}
              afterSuccess={() => {
                setHideSalesModal(true);
              }}
              onImagePreview={(value) => {
                setHideSalesModal(value);
              }}
            />
          </DialogContentBordered>
        </Dialog>
      )}
    </>
  );
};

const NON_STOCK_MOVEMENT_TYPES = [
  "estimate",
  "delivery-note",
  "sales-order",
  "purchase-order",
];

const itemActivitySortOptions = [
  {
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
  },
];

const itemActivityFilterOptions = [
  {
    label: "allActivity",
    value: "all",
  },
  {
    label: "sales",
    value: "sale",
  },
  {
    label: "purchase",
    value: "purchase",
  },
  {
    label: "addedStock",
    value: "add",
  },
  {
    label: "reducedStock",
    value: "reduce",
  },
  {
    label: "salesReturn",
    value: "sale-return",
  },
  {
    label: "purchaseReturn",
    value: "purchase-return",
  },
  { label: "Quotation", value: "estimate" },
  { label: "deliveryNote", value: "delivery-note" },
  { label: "salesOrder", value: "sales-order" },
  { label: "purchaseOrder", value: "purchase-order" },
];

"use client";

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
import { HeadingLg } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInfiniteInventoryTransactionList } from "@/query-mutations/inventory";
import { cn } from "@/utils";
import { useState } from "react";
import { TableEmptySection } from "./table-empty";
import { RemarkHoverCard } from "@/components/hover-cards";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { Badge } from "@/components/ui/badge";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { StockDialogContent, StockForm } from "./stock-form-dialog";
import { Dialog } from "@/components/ui/dialog";
import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import { formatStockWithUnits } from "../format-stock-with-units";

export function ItemActivityTabbedView({ item }) {
  const router = useRouter();
  const itemId = router.query.id;
  const [itemType, setItemType] = useState(itemTypeOptions[0].value);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const {
    data: transactions,
    isLoading,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteInventoryTransactionList({
    idx: itemId,
    q: debouncedSearch,
    type: itemType === "all" ? "" : itemType,
    ordering: "date",
  });

  const transactionsCount = transactions?.pages?.[0]?.count ?? 0;
  const transactionsData = transactions?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionsData?.length,
      totalDbRowCount: transactionsCount,
    });

  const isInitialFetch =
    transactions && !debouncedSearch && itemType === itemTypeOptions[0].value;

  return (
    <div>
      <div className="flex items-center pb-6">
        <HeadingLg>Item Activity ({transactionsCount ?? 0})</HeadingLg>
        {isLoading ? (
          <div className="ml-auto flex gap-x-3">
            <Skeleton className="w-[34px] h-8 rounded-4" />
            <Skeleton className="w-[124px] h-8 rounded-4" />
          </div>
        ) : (
          (debouncedSearch !== "" ||
            itemType !== "all" ||
            transactionsCount > 0) && (
            <div className="ml-auto flex gap-x-3">
              <ExpandableSearch value={search} onChange={setSearch} />
              <Select value={itemType} onValueChange={setItemType}>
                <SelectTrigger intent="outline">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent align="end">
                  {itemTypeOptions.map(({ label, value }) => (
                    <SelectItemWithItemText key={value} value={value}>
                      {label}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )
        )}
      </div>
      {!isLoading && transactionsCount < 1 ? (
        <TableEmptySection
          hideDescription
          title={
            isInitialFetch && transactionsCount === 0
              ? "Item Activity"
              : "Results"
          }
        />
      ) : (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[650px] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Change</TableHead>
              {item?.item_type === "product" && <TableHead>Quantity</TableHead>}
              <TableHead>Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={item?.item_type === "product" ? 5 : 4} />
            ) : (
              transactionsData?.map((transaction) => {
                return (
                  <TransactionRow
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

const TransactionRow = ({ transaction, item }) => {
  const quantityFormatter = useQuantityFormatter();
  const [isAddReduceStockDialogOpen, setAddStockDialogOpen] = useState(false);
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);

  const onDeleteSuccess = () => {
    setAddStockDialogOpen(false);
    setDeleteConfirmationDialogOpen(false);
  };
  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => setAddStockDialogOpen(true)}
      >
        <TableCell className="min-w-28">
          <div className="space-y-1">
            <h3>{transaction.type_title}</h3>
            {transaction?.image_1 ||
              transaction?.image_2 ||
              (transaction?.image_3 && (
                <ImageGridWithPreviews
                  images={[
                    transaction?.image_1,
                    transaction?.image_2,
                    transaction?.image_3,
                  ]}
                />
              ))}
          </div>
        </TableCell>
        <TableCell className="min-w-28">
          <DateTooltip date={transaction.date} />
        </TableCell>
        <TableCell className="min-w-28">
          <p
            className={cn(
              "capitalize text-14 font-medium",
              transaction?.type === "reduce"
                ? "text-secondary-hover"
                : "text-primary-hover"
            )}
          >
            <span>{transaction?.type === "reduce" ? "-" : "+"}</span>
            <span>
              {quantityFormatter(transaction?.quantity ?? 0)}{" "}
              {transaction?.unit_title}
            </span>
          </p>
        </TableCell>
        {item?.item_type === "product" && (
          <TableCell className="min-w-28">
            <Badge
              intent={
                transaction?.net_quantity > 0 ? "primarySoft" : "errorSoft"
              }
            >
              {/* replace negative sign */}
              {formatStockWithUnits({
                stock: transaction?.net_quantity,
                primaryUnit: transaction?.unit_title,
                secondaryUnit: transaction?.secondary_unit_title,
                conversionRate: transaction?.conversion_rate,
              })?.replace(/^-/, "")}
            </Badge>
          </TableCell>
        )}
        <TableCell>
          {transaction?.note ? (
            <RemarkHoverCard className="max-w-40" remark={transaction.note} />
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
          title="Edit Stock"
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
    </>
  );
};

const itemTypeOptions = [
  {
    label: "All Activity",
    value: "all",
  },
  {
    label: "Sales",
    value: "sale",
  },
  {
    label: "Purchase",
    value: "purchase",
  },
  {
    label: "Added Stock",
    value: "add",
  },
  {
    label: "Reduced Stock",
    value: "reduce",
  },
  {
    label: "Sales Return",
    value: "sale-return",
  },
  {
    label: "Purchase Return",
    value: "purchase-return",
  },
];

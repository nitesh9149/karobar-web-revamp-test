import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInfiniteInventoryList } from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { formatNumber, getFirstCharUpperCase } from "@/utils";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDebounce } from "@/hooks/use-debounce";

export function ItemsTable({ search }) {
  const router = useRouter();
  const debouncedSearch = useDebounce(search);
  const currencyFormatter = useCurrencyPositionFormatter();
  const categoryId = router.query.id;

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteInventoryList({
      category: categoryId,
      page_size: 20,
      search: debouncedSearch,
    });

  const itemsList = data?.pages.flatMap((page) => page.results);
  const itemsCount = data?.pages?.[0]?.count ?? 0;
  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: itemsList?.length,
      totalDbRowCount: itemsCount,
    });

  if (!isLoading && itemsCount === 0) {
    return <EmptyItemsTable />;
  }
  return (
    <Table
      ref={tableContainerRef}
      containerClassName="max-h-[calc(100vh-10.5rem)] overflow-y-auto"
      onTableContainerScroll={fetchMoreOnBottomReached}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Item Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Sales Price</TableHead>
          <TableHead>Purchase Price</TableHead>
          <TableHead>Stock Value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          itemsList?.map((item) => (
            <TableRow
              key={item?.idx}
              onClick={() => router.push(`/inventory/item-detail/${item?.idx}`)}
              className="cursor-pointer"
            >
              <TableCell>
                <div className="flex gap-3 items-center">
                  <Avatar size="1">
                    <AvatarImage
                      src={item?.image_1 || item?.image_2 || item?.image_3}
                      alt={item?.name}
                    />
                    <AvatarFallback>
                      {getFirstCharUpperCase(item?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <Tooltip>
                    <TooltipTrigger>
                      <BodySm className="max-w-32 text-left truncate">
                        {item?.name.charAt(0).toUpperCase() +
                          item?.name.slice(1)}
                      </BodySm>
                    </TooltipTrigger>

                    {item?.name.length > 17 && (
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        title={item?.name}
                        className="max-w-[250px]"
                      />
                    )}
                  </Tooltip>
                </div>
              </TableCell>
              <TableCell>{item?.item_type_title}</TableCell>
              <TableCell>
                {item?.net_quantity > item?.low_stock ? (
                  <p>
                    {item?.net_quantity} {item?.primary_unit_title}
                  </p>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        className={
                          item?.net_quantity > 0 ? "text-orange" : "text-error"
                        }
                      >
                        {item?.net_quantity} {item?.primary_unit_title}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      intent={item?.net_quantity > 0 ? "warning" : "error"}
                      title={
                        toolTipMessage[item?.net_quantity > 0 ? "low" : "out"]
                      }
                    />
                  </Tooltip>
                )}
              </TableCell>
              <TableCell>
                {item?.sales_price
                  ? currencyFormatter(item.sales_price)
                  : TABLE_FALLBACK_TEXT}
              </TableCell>
              <TableCell>
                {" "}
                {item?.purchase_price
                  ? currencyFormatter(item.purchase_price)
                  : TABLE_FALLBACK_TEXT}
              </TableCell>
              <TableCell>
                <div className="gap-x-6 flex items-center">
                  <p>
                    {item?.stock_value
                      ? currencyFormatter(item.stock_value)
                      : TABLE_FALLBACK_TEXT}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableSkeleton col={6} />
        )}
        {isFetchingNextPage && <TableSkeleton row={5} col={6} />}
      </TableBody>
    </Table>
  );
}

function EmptyItemsTable() {
  return (
    <div className="h-full grid place-content-center pt-24">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/no-result-variant.png"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader>
          <EmptyTitle>No Items Found</EmptyTitle>
          <EmptyDescription>
            Please search with different keywords or create new items to this
            category
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

const toolTipMessage = {
  out: "Item is Out of Stocks",
  low: "Item is on Low Stock",
};

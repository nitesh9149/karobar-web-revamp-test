import React, { useState } from "react";
import { UnfoldIcon } from "@/components/icons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useInfiniteInventoryList } from "@/query-mutations/inventory";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  CategorySelect,
  SortByOptions,
  sortByOptions,
  stockOptions,
  typeOptions,
} from "./filter";
import { ItemsEmptySection } from "./items-empty";
import { PageHeader } from "@/components/ui/page";
import { ItemListPageAction } from "./actions";
import { useRouter } from "next/router";
import { TableEmptySection } from "../table-empty";
import { ItemOperationDropdown } from "../item-detail/item-detail-operations";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { debounceMixpanelTracking, getInitialsOfFirstTwoWords } from "@/utils";
import { ImagePreview } from "@/components/image-preview";
import { TextHoverCard } from "@/components/hover-cards";
import { ItemQuantityTableCell } from "./item-quantity-table-cell";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

const debouncedTrackSearchInventory = debounceMixpanelTracking(({ value }) => {
  // value must be defined in order to emit a search event
  if (value) {
    mixpanel.trackSearchInventory();
  }
});

export function ItemsTable() {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [type, setType] = useState(typeOptions[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const currencyFormatter = useCurrencyPositionFormatter();
  const debouncedSearch = useDebounce(searchTerm);
  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const {
    data: items,
    isLoading,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteInventoryList({
    search: debouncedSearch,
    category: category === "all" ? "" : category,
    item_type: type === "all" ? "" : type,
    stock_type: stock === "all" ? "" : stock,
    ordering: sortBy,
  });

  const allItems = items?.pages.flatMap((page) => page.results) || [];
  const itemsCount = items?.pages?.[0]?.count ?? 0;

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: allItems.length,
      totalDbRowCount: itemsCount,
    });

  const isInitialFetch =
    allItems &&
    debouncedSearch === "" &&
    category === "all" &&
    type === "all" &&
    stock === "all" &&
    sortBy === sortByOptions[0].value;

  if (isInitialFetch && !isFetching && itemsCount === 0) {
    return <ItemsEmptySection />;
  }

  return (
    <>
      <PageHeader title={`Items List (${itemsCount ?? 0})`}>
        <ItemListPageAction />
      </PageHeader>
      <div className="mt-8 mb-4">
        <div className="flex md:flex-row flex-col flex-wrap gap-3">
          <div className="w-full md:max-w-[326px]">
            <SearchInput
              size="slim"
              value={searchTerm}
              onValueChange={(value) => {
                setSearchTerm(value);
                debouncedTrackSearchInventory({ value });
              }}
              placeholder="Search items..."
            />
          </div>
          <div className="flex flex-wrap gap-3 flex-1">
            <CategorySelect
              value={category}
              onChange={(value) => setCategory(value)}
              placeholder="All Categories"
            />

            <Select
              value={stock}
              onValueChange={(nextValue) => {
                setStock(nextValue);
                mixpanel.trackFilterInventoryByStock(nextValue);
              }}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder="Stock">
                  {stockOptions.find((option) => option.value === stock)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stockOptions.map(({ label, value }) => (
                  <SelectItem key={label} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={type}
              onValueChange={(newType) => {
                setType(newType);
                mixpanel.trackFilterInventoryByType(newType);
              }}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder="Type">
                  {typeOptions.find((option) => option.value === type)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map(({ label, value }) => (
                  <SelectItem key={label} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="md:ml-auto"
                  size="2"
                  intent="outline"
                  iconStart={UnfoldIcon}
                >
                  Sort By
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-52" align="end">
                <SortByOptions
                  value={sortBy}
                  onChange={(value) => setSortBy(value)}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
      <div className="pb-6">
        {isLoading || itemsCount > 0 ? (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[700px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Item Code</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Sales Price</TableHead>
                <TableHead>Purchase Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={7} />
              ) : (
                allItems?.length > 0 &&
                allItems.map((item) => (
                  <TableRow
                    key={item.idx}
                    onClick={() => {
                      if (isPermissionViewItem) {
                        router.push(`/inventory/item-detail/${item.idx}`);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <TableCell>
                      <div className="flex gap-3 items-center capitalize">
                        <ImagePreview src={[item?.item_image]}>
                          <Avatar size="1">
                            <AvatarImage
                              src={item?.item_image}
                              alt={item?.name}
                            />
                            <AvatarFallback>
                              {getInitialsOfFirstTwoWords(item?.name)}
                            </AvatarFallback>
                          </Avatar>
                        </ImagePreview>
                        {item?.name ? (
                          <TextHoverCard
                            className="max-w-40"
                            text={item.name}
                          />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="min-w-24">
                      {item?.item_type_title}
                    </TableCell>
                    <TableCell>
                      {item?.category_title ? (
                        <TextHoverCard text={item.category_title} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                    <TableCell className="min-w-0">
                      {item?.code ? (
                        <TextHoverCard className="max-w-24" text={item.code} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>

                    <ItemQuantityTableCell
                      lowStock={item?.low_stock}
                      itemType={item?.item_type}
                      primaryUnitTitle={item?.primary_unit_title}
                      netQuantity={item?.net_quantity}
                    />

                    {/* <TableCell>
                      {item?.item_type === "service" ? (
                        TABLE_FALLBACK_TEXT
                      ) : item?.net_quantity > item?.low_stock ? (
                        <p className="text-nowrap">
                          {quantityFormatter(item?.net_quantity ?? 0)}{" "}
                          {item?.primary_unit_title}
                        </p>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              className={cn(
                                "text-nowrap",
                                item?.net_quantity > 0
                                  ? "text-orange"
                                  : "text-error"
                              )}
                            >
                              {quantityFormatter(item?.net_quantity ?? 0)}{" "}
                              {item?.primary_unit_title}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent
                            intent={
                              item?.net_quantity > 0 ? "warning" : "error"
                            }
                            title={
                              toolTipMessage[
                                item?.net_quantity > 0 ? "low" : "out"
                              ]
                            }
                          />
                        </Tooltip>
                      )}
                    </TableCell> */}

                    <TableCell>
                      {item?.sales_price
                        ? currencyFormatter(item.sales_price)
                        : TABLE_FALLBACK_TEXT}
                    </TableCell>
                    <TableCell>
                      <div className="gap-x-3 flex items-center justify-between">
                        <p className="text-nowrap">
                          {item?.purchase_price && item?.item_type === "product"
                            ? currencyFormatter(item.purchase_price)
                            : TABLE_FALLBACK_TEXT}
                        </p>
                        <div onClick={(e) => e.stopPropagation()}>
                          <ItemOperationDropdown
                            type="tableAction"
                            item={item}
                          />
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={7} />}
            </TableBody>
          </Table>
        ) : (
          <TableEmptySection />
        )}
      </div>
    </>
  );
}

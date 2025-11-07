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
import {
  debounceMixpanelTracking,
  getInitialsOfFirstTwoWords,
  isCurrentBusinessArchived,
} from "@/utils";
import { ImagePreview } from "@/components/image-preview";
import { TextHoverCard } from "@/components/hover-cards";
import { ItemQuantityTableCell } from "./item-quantity-table-cell";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";

import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const debouncedTrackSearchInventory = debounceMixpanelTracking(({ value }) => {
  // value must be defined in order to emit a search event
  if (value) {
    mixpanel.trackSearchInventory();
  }
});

export function ItemsTable() {
  const router = useRouter();
  const { t } = useTranslation();
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [type, setType] = useState(typeOptions[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const currencyFormatter = useCurrencyPositionFormatter();
  const debouncedSearch = useDebounce(searchTerm);
  const privacyMode = usePrivacyMode();
  const isPermissionViewItem = useStaffPermissionCheck("view_item");
  const hasHidePurchasePricePerm = useStaffPermissionCheck(
    "hide_purchase_price",
  );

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

  const tableSkeletonCol = hasHidePurchasePricePerm ? 6 : 7;

  return (
    <>
      <PageHeader title={`${t("itemsList")} (${itemsCount ?? 0})`}>
        {!isCurrentBusinessArchived() && <ItemListPageAction />}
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
              placeholder={`${t("searchItems")}...`}
            />
          </div>
          <div className="flex flex-wrap gap-3 flex-1">
            <CategorySelect
              value={category}
              placeholder={t("allCategories")}
              onChange={(value) => setCategory(value)}
            />

            <Select
              value={stock}
              onValueChange={(nextValue) => {
                setStock(nextValue);
                mixpanel.trackFilterInventoryByStock(nextValue);
              }}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder={t("stock")}>
                  {t(
                    stockOptions.find((option) => option.value === stock)
                      ?.label,
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stockOptions.map(({ label, value }) => (
                  <SelectItem key={label} value={value}>
                    {t(label)}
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
                <SelectValue placeholder={t("type")}>
                  {t(
                    typeOptions.find((option) => option.value === type)?.label,
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map(({ label, value }) => (
                  <SelectItem key={label} value={value}>
                    {t(label)}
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
                  {t("sortBy")}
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
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("itemName")}</TableHead>
                <TableHead>{t("type")}</TableHead>
                <TableHead>{t("category")}</TableHead>
                <TableHead>{t("itemCode")}</TableHead>
                <TableHead>{t("salesPrice")}</TableHead>
                {hasHidePurchasePricePerm ? null : (
                  <TableHead>{t("purchasePrice")}</TableHead>
                )}
                <TableHead>{t("quantity")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={tableSkeletonCol} />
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
                    <TableCell className="max-w-60">
                      <div className="flex gap-3 items-center">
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
                        <span className="break-all">
                          {item?.name ? item.name : TABLE_FALLBACK_TEXT}
                        </span>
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

                    <TableCell>{currencyFormatter(item.sales_price)}</TableCell>

                    {hasHidePurchasePricePerm ? null : (
                      <TableCell>
                        <p className="text-nowrap">
                          {currencyFormatter(item.purchase_price, {
                            privacyMode,
                            formattedStr: TABLE_FALLBACK_TEXT,
                          })}
                        </p>
                      </TableCell>
                    )}

                    <ItemQuantityTableCell
                      lowStock={item?.low_stock}
                      itemType={item?.item_type}
                      primaryUnitTitle={item?.primary_unit_title}
                      netQuantity={item?.net_quantity}
                    >
                      {!isCurrentBusinessArchived() && (
                        <div onClick={(e) => e.stopPropagation()}>
                          <ItemOperationDropdown
                            type="tableAction"
                            item={item}
                          />
                        </div>
                      )}
                    </ItemQuantityTableCell>
                  </TableRow>
                ))
              )}
              {isFetchingNextPage && (
                <TableSkeleton row={10} col={tableSkeletonCol} />
              )}
            </TableBody>
          </Table>
        ) : (
          <TableEmptySection />
        )}
      </div>
    </>
  );
}

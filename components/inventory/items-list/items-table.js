import React, { useState } from "react";
import { UnfoldIcon, VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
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
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { StockActions } from "./stock-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useInventoryItems } from "@/query-mutations/inventory";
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
import { useDebounce } from "@uidotdev/usehooks";
import { CategorySelect, SortByOptions } from "./filter";
import { ItemsEmptySection } from "./items-empty";
import { PageHeader } from "@/components/ui/page";
import { ItemListPageAction } from "./actions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRouter } from "next/router";

export function ItemsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stock, setStock] = useState(stockOptions[0].value);
  const [type, setType] = useState(typeOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState("all");
  const router = useRouter();

  const debouncedSearch = useDebounce(searchTerm, 300);

  const { data: items, isLoading } = useInventoryItems({
    search: debouncedSearch,
    category: category === "all" ? "" : category,
    item_type: type === "all" ? "" : type,
    stock_type: stock === "all" ? "" : stock,
    ordering: sortBy,
  });
  const allItems = items?.pages.flatMap((page) => page.results);
  const itemsCount = items?.pages?.[0]?.count ?? 0;
  const isInitialFetch =
    allItems &&
    !debouncedSearch &&
    category === "all" &&
    type === "all" &&
    stock === "all" &&
    sortBy === sortByOptions[0].value;

  if (isInitialFetch && itemsCount === 0) {
    return <ItemsEmptySection />;
  }

  return (
    <>
      <PageHeader title="Items List">
        <ItemListPageAction />
      </PageHeader>
      <div className="mt-8">
        <div className="flex md:flex-row flex-col flex-wrap gap-3">
          <div className="w-full md:max-w-[326px]">
            <SearchInput
              size="slim"
              value={searchTerm}
              onValueChange={setSearchTerm}
              placeholder="Search items..."
            />
          </div>
          <div className="flex flex-wrap gap-3 flex-1">
            <CategorySelect
              value={category}
              onChange={(value) => setCategory(value)}
              intent="outline"
            />
            <Select value={stock} onValueChange={setStock}>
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

            <Select value={type} onValueChange={setType}>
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
      {isLoading ? (
        <TableSkeleton col={8} />
      ) : (
        <Table className="mt-4">
          <TableHeader>
            <TableRow>
              <TableHead>Item Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Item Code</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Sales Price</TableHead>
              <TableHead>Purchase Price</TableHead>
              <TableHead>Stock Value</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allItems?.length > 0 &&
              allItems.map((item) => (
                <TableRow
                  key={item.idx}
                  onClick={() =>
                    router.push(`/inventory/item-detail/${item.idx}`)
                  }
                  className="cursor-pointer"
                >
                  <TableCell>
                    <div className="flex gap-3 items-center">
                      <Avatar size="1">
                        <AvatarImage src={item?.image_1} alt={item?.name} />
                        <AvatarFallback>{item?.name[0]}</AvatarFallback>
                      </Avatar>
                      <BodySm className="max-w-32 truncate">
                        {item?.name}
                      </BodySm>
                    </div>
                  </TableCell>
                  <TableCell>{item?.item_type_title}</TableCell>
                  <TableCell>
                    {item?.category_title || TABLE_FALLBACK_TEXT}
                  </TableCell>
                  <TableCell>{item?.code || TABLE_FALLBACK_TEXT}</TableCell>
                  <TableCell>
                    {item?.net_quantity > item?.low_stock ? (
                      <p>
                        {item?.net_quantity} {item?.primary_unit_title}
                      </p>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button>{item?.net_quantity}</button>
                        </TooltipTrigger>
                        <TooltipContent
                          intent={item?.net_quantity > 0 ? "warning" : "error"}
                          title={
                            toolTipMessage[
                              item?.net_quantity > 0 ? "low" : "out"
                            ]
                          }
                        />
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>
                    {item?.sales_price
                      ? `Rs. ${item.sales_price}`
                      : TABLE_FALLBACK_TEXT}
                  </TableCell>
                  <TableCell>
                    {item?.purchase_price
                      ? `Rs. ${item.purchase_price}`
                      : TABLE_FALLBACK_TEXT}
                  </TableCell>
                  <TableCell>
                    <div className="gap-x-6 flex items-center">
                      <p>
                        {item?.stock_value
                          ? `Rs. ${item.stock_value}`
                          : TABLE_FALLBACK_TEXT}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <StockActions item={item}>
                      <IconButton
                        label="More Action"
                        intent="neutralSoft"
                        className="bg-transparent"
                      >
                        <VerticalDotIcon />
                      </IconButton>
                    </StockActions>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

const categories = [
  {
    label: "All Categories",
    value: "allCategories",
  },
  {
    label: "General",
    value: "general",
  },
  {
    label: "Mobile Phone",
    value: "mobilePhone",
  },
  {
    label: "Electronics",
    value: "electronics",
  },
  {
    label: "Desktop",
    value: "Desktop",
  },
];

const stockOptions = [
  {
    label: "All Stock",
    value: "all",
  },
  {
    label: "Low Stock",
    value: "low_stock",
  },
  {
    label: "In Stock",
    value: "in_stock",
  },
  {
    label: "Out of Stock",
    value: "out_stock",
  },
];

const typeOptions = [
  {
    label: "All Items",
    value: "all",
  },
  {
    label: "Product",
    value: "product",
  },
  {
    label: "Services",
    value: "service",
  },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Quantity: High to Low",
    value: "quantity",
  },
  {
    label: "Quantity: Low to High",
    value: "-quantity",
  },
  {
    label: "Name: A to Z",
    value: "name",
  },
  {
    label: "Name: Z to A",
    value: "-name",
  },
];

const toolTipMessage = {
  out: "Item is Out of Stocks",
  low: "Item is on Low Stock",
};

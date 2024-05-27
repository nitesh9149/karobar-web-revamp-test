import React, { useState } from "react";
import {
  ManageCategoryIcon,
  UnfoldIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { StockActions } from "./stock-actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInventoryItems } from "@/query-mutations/inventory";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@uidotdev/usehooks";
import { SortByOptions } from "./filter";

export function ItemsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stock, setStock] = useState(stockOptions[0].value);
  const [type, setType] = useState(typeOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState(categories[0].value);

  const debouncedSearch = useDebounce(searchTerm, 300);

  const { data: items } = useInventoryItems({
    search: debouncedSearch,
    category: "",
    item_type: type === "all" ? "" : type,
    stock_type: stock === "all" ? "" : type,
    ordering: sortBy,
  });
  const allItems = items?.pages.flatMap((page) => page.results);
  return (
    <>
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
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger intent="outline">
                <SelectValue aria-label={category} placeholder="Category">
                  {categories.find((c) => c.value === category)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="min-w-[230px]">
                {categories.map(({ label, value }) => (
                  <SelectItem key={label} value={value}>
                    {label}
                  </SelectItem>
                ))}
                <SelectSeparator />
                <Link className="flex items-center gap-x-2 py-2" href="/">
                  <span className="text-icon-active">
                    <ManageCategoryIcon />
                  </span>
                  <BodySm
                    as="span"
                    className="font-medium text-14 text-default"
                  >
                    Manage Categories
                  </BodySm>
                </Link>
              </SelectContent>
            </Select>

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
      <Table className="mt-4">
        <TableHeader>
          <TableRow>
            <TableHead>Item Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Item Code</TableHead>
            {/* <TableHead>Quantity</TableHead> */}
            <TableHead>Sales Price</TableHead>
            <TableHead>Purchase Price</TableHead>
            <TableHead>Stock Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allItems?.length > 0 &&
            allItems.map(
              ({
                idx,
                name,
                category_title,
                item_type_title,
                code,
                sales_price,
                purchase_price,
                opening_stock,
                image_1,
              }) => {
                const quantityClassNames = {
                  low: "text-orange",
                  out: "text-error",
                  normal: "",
                };

                {
                  /* const quantityMode =
                quantity > 5 ? "normal" : quantity <= 0 ? "out" : "low";

              const Comp = quantityMode === "normal" ? "p" : "button";

              const quantityNode = (
                <Comp className={quantityClassNames[quantityMode]}>
                  {quantity} Pcs
                </Comp>
              ); */
                }

                return (
                  <TableRow key={idx} className="cursor-pointer">
                    <TableCell>
                      <div className="flex gap-3 items-center">
                        <Avatar size="1">
                          <AvatarImage src={image_1} alt={name} />
                          <AvatarFallback>{name[0]}</AvatarFallback>
                        </Avatar>
                        <BodySm className="max-w-32 truncate">{name}</BodySm>
                      </div>
                    </TableCell>
                    <TableCell>{item_type_title}</TableCell>
                    <TableCell>
                      {category_title || TABLE_FALLBACK_TEXT}
                    </TableCell>
                    <TableCell>{code || TABLE_FALLBACK_TEXT}</TableCell>
                    {/* <TableCell>
                    {quantityMode == "normal" ? (
                      quantityNode
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>{quantityNode}</TooltipTrigger>
                        <TooltipContent
                          intent={quantityMode === "low" ? "warning" : "error"}
                          title={toolTipMessage[quantityMode]}
                        />
                      </Tooltip>
                    )}
                  </TableCell> */}
                    <TableCell>
                      {sales_price ? `Rs. ${sales_price}` : TABLE_FALLBACK_TEXT}
                    </TableCell>
                    <TableCell>
                      {purchase_price
                        ? `Rs. ${purchase_price}`
                        : TABLE_FALLBACK_TEXT}
                    </TableCell>
                    <TableCell>
                      <div className="gap-x-6 flex items-center">
                        <p>
                          {opening_stock
                            ? `Rs. ${opening_stock}`
                            : TABLE_FALLBACK_TEXT}
                        </p>
                        <StockActions>
                          <IconButton
                            label="More Action"
                            intent="neutralSoft"
                            className="bg-transparent"
                          >
                            <VerticalDotIcon />
                          </IconButton>
                        </StockActions>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              }
            )}
        </TableBody>
      </Table>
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

"use client";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { stockCategories } from "../static-data";
import { SearchInput } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "@/components/icons";

const ItemRateListReportSection = () => {
  const [search, setSearch] = useState("");
  const [categoryType, setCategoryType] = useState(stockCategories[0].value);
  const [prices, setPrices] = useState(priceList.map((price) => price.value));
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Item Rate List Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search sales report...`}
            />
          </div>
          <Select value={categoryType} onValueChange={setCategoryType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {stockCategories.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="2" intent="outline" iconEnd={ChevronDown}>
                Price List
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {priceList.map(({ label, value }) => (
                <DropdownMenuCheckboxItem
                  key={value}
                  checked={prices.includes(value)}
                  onCheckedChange={() => {
                    prices.includes(value)
                      ? setPrices(prices.filter((price) => price !== value))
                      : setPrices([...prices, value]);
                  }}
                  value={value}
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                {prices.includes("purchase") && (
                  <TableHead>Purchase Price</TableHead>
                )}
                {prices.includes("sales") && <TableHead>Sales Price</TableHead>}
                {prices.includes("mrp") && <TableHead>MRP</TableHead>}
                {prices.includes("wholesale") && (
                  <TableHead>Wholesale Price</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {new Array(5).fill().map((_, i) => (
                <TableRow key={i}>
                  <TableCell>Cheese</TableCell>
                  {prices.includes("purchase") && (
                    <TableCell>Rs. 10,000</TableCell>
                  )}
                  {prices.includes("sales") && (
                    <TableCell>Rs. 10,000</TableCell>
                  )}
                  {prices.includes("mrp") && <TableCell>Rs. 10,000</TableCell>}
                  {prices.includes("wholesale") && (
                    <TableCell>Rs. 10,000</TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <NotFoundSection type="items" title="No Item Found" />
        )}
      </div>
    </div>
  );
};

const priceList = [
  { label: "Purchase", value: "purchase" },
  { label: "Sales", value: "sales" },
  { label: "MRP", value: "mrp" },
  { label: "Wholesale Price", value: "wholesale" },
];

export { ItemRateListReportSection };

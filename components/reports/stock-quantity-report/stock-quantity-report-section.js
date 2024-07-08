"use client";
import { SearchInput } from "@/components/ui/input";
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
import { DateRangeFilter } from "@/components/date-range-filter";

const StockQuantityReportSection = () => {
  const [search, setSearch] = useState("");
  const [categoryType, setCategoryType] = useState(stockCategories[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Stock Quantity Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search...`}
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
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Opening Quantity</TableHead>
                <TableHead>Quantity In</TableHead>
                <TableHead>Quantity Out</TableHead>
                <TableHead>Closing Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {new Array(5).fill().map((_, i) => (
                <TableRow key={i}>
                  <TableCell>Easy Cheese</TableCell>
                  <TableCell>10 pcs</TableCell>
                  <TableCell>10 pcs</TableCell>
                  <TableCell>10 pcs</TableCell>
                  <TableCell>10 pcs</TableCell>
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

export { StockQuantityReportSection };

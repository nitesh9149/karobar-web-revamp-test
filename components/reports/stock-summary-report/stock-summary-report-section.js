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
import { DateRangeFilter } from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { dueTypes } from "../static-data";

const StockSummaryReportSection = () => {
  const [search, setSearch] = useState("");
  const [categoryType, setCategoryType] = useState(dueTypes[0].value);
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Stock Summary Report" />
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
              <SelectValue placeholder="All Type" />
            </SelectTrigger>
            <SelectContent>
              {dueTypes.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard amount="10000" description="Total Stock Value" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Stock Quantity</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {new Array(5).fill().map((_, i) => (
                <TableRow key={i}>
                  <TableCell>Easy Cheese</TableCell>
                  <TableCell>10 pcs</TableCell>
                  <TableCell>Rs. 10,000</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <NotFoundSection title="No Transaction Found" />
        )}
      </div>
    </div>
  );
};

export { StockSummaryReportSection };

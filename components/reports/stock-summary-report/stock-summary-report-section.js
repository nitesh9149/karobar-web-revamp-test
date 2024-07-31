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
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { stockCategories } from "../static-data";

const StockSummaryReportSection = () => {
  const [search, setSearch] = useState("");
  const [categoryType, setCategoryType] = useState(stockCategories[0].value);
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
          <NotFoundSection type="items" title="No Item Found" />
        )}
      </div>
    </div>
  );
};

export { StockSummaryReportSection };

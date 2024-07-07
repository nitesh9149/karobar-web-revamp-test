"use client";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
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
import { dueTypes, stockCategories, stockItems } from "../static-data";
import { DateRangeFilter } from "@/components/date-range-filter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/utils";
import Avatar from "@/components/avatar";

const ItemDetailReportSection = () => {
  const [item, setItem] = useState("");
  const [categoryType, setCategoryType] = useState(stockCategories[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Item Detail Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <Select value={item} onValueChange={setItem}>
            <SelectTrigger intent="outline" className="w-full sm:max-w-80">
              <SelectValue placeholder="Select Item" />
            </SelectTrigger>
            <SelectContent sameAsTriggerWidth>
              {stockItems.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  <div className="flex gap-2 items-center">
                    <Avatar size="2" fallback="i" className="size-6" />
                    <SelectItemText>{label}</SelectItemText>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        <ReportCardWrapper>
          <ReportCard
            amount="10"
            type="stock"
            description="Current Stock Quantity"
          />
          <ReportCard amount="100" description="Stock Value" />
        </ReportCardWrapper>
        {!item ? (
          <NotFoundSection type="items" title="Select Item to View Report" />
        ) : 1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Closing Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {new Array(5).fill().map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger>{formatDate(new Date())}</TooltipTrigger>
                      <TooltipContent
                        title={formatDate(new Date(), "dd MMM yyyy h:mm a")}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell>Purchase #1</TableCell>
                  <TableCell>Sabin Thapa</TableCell>
                  <TableCell>-10 pcs</TableCell>
                  <TableCell>10 pcs</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <NotFoundSection title="No Item Found" />
        )}
      </div>
    </div>
  );
};

export { ItemDetailReportSection };

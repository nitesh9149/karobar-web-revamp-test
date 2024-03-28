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
import { expenseCategories } from "../static-data";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/lib/utils";
import RemarkHoverCard from "@/components/remark-hover-card";

const ExpenseTransactionSection = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(expenseCategories[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Expense Transaction" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search...`}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Category" />
            </SelectTrigger>
            <SelectContent>
              {expenseCategories.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard amount="10000" description="Total Amount" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Notes/Remarks</TableHead>
                <TableHead>Amount</TableHead>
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
                  <TableCell>Management Fees</TableCell>
                  <TableCell>
                    <RemarkHoverCard remark="Something is written" />
                  </TableCell>
                  <TableCell>Rs. 70,000</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <NotFoundSection />
        )}
      </div>
    </div>
  );
};

export { ExpenseTransactionSection };

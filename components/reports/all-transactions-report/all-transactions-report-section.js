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
import { transactionTypes } from "../static-data";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/lib/utils";

const AllTransactionsReportSection = () => {
  const [search, setSearch] = useState("");
  const [transactionType, setTransactiionType] = useState(
    transactionTypes[0].value
  );
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="All Transactions Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search...`}
            />
          </div>
          <Select value={transactionType} onValueChange={setTransactiionType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Transactions" />
            </SelectTrigger>
            <SelectContent>
              {transactionTypes.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard amount="100" type="entries" description="Total Entries" />
          <ReportCard amount="500" description="Total Amount" />
          <ReportCard amount="800" description="To Receive" />
          <ReportCard amount="200" description="To Give" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Received Amount</TableHead>
                <TableHead>Balance Amount</TableHead>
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
                  <TableCell>Sales #{i + 1}</TableCell>
                  <TableCell>Ram Shah</TableCell>
                  <TableCell>Rs. 70,000</TableCell>
                  <TableCell>Rs. 70,000</TableCell>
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

export { AllTransactionsReportSection };

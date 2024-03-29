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
import { invoiceTypes, transactionTypes } from "../static-data";

const DayBookReportSection = () => {
  const [search, setSearch] = useState("");
  const [invoiceStatus, setInvoiceStatus] = useState(invoiceTypes[0].value);
  const [transactionType, setTransactionType] = useState(
    transactionTypes[0].value
  );
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Day Book Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search entries...`}
            />
          </div>
          <Select value={transactionType} onValueChange={setTransactionType}>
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
          <Select value={invoiceStatus} onValueChange={setInvoiceStatus}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Invoice Status" />
            </SelectTrigger>
            <SelectContent>
              {invoiceTypes.map(({ label, value }) => (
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
          <ReportCard amount="800" description="Money In" />
          <ReportCard amount="200" description="Money Out" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Money In</TableHead>
                <TableHead>Money Out</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {new Array(5).fill().map((_, i) => (
                <TableRow key={i}>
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
          <NotFoundSection title="No Transaction Found" />
        )}
      </div>
    </div>
  );
};

export { DayBookReportSection };

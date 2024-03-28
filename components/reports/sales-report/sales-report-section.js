"use client";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DateRangeFilter } from "@/components/date-range-filter";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { invoiceTypes, sortByOptions } from "../static-data";

const SalesReportSection = () => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [invoiceStatus, setInvoiceStatus] = useState(invoiceTypes[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Sales Report" />
        <div className="flex flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search sales report...`}
            />
          </div>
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
          <div className="md:ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-description="Sort List Based on Given Options"
                  size="2"
                  intent="outline"
                  iconStart={UnfoldIcon}
                >
                  Sort By
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={setSortBy}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <ReportCardWrapper>
          <ReportCard amount="100" type="entries" description="Total Sales" />
          <ReportCard amount="500" description="Total Sales Amount" />
          <ReportCard amount="800" description="Paid" />
          <ReportCard amount="200" description="Unpaid" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Invoice no.</TableHead>
                <TableHead>Status</TableHead>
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
                  <TableCell>Ram Shah</TableCell>
                  <TableCell>1001</TableCell>
                  <TableCell>
                    <Badge
                      intent={
                        i % 3 === 1
                          ? "secondarySoft"
                          : i % 3 === 2
                          ? "infoSoft"
                          : "primarySoft"
                      }
                    >
                      {i % 3 === 1
                        ? "UNPAID"
                        : i % 3 === 2
                        ? "PARTIAL"
                        : "PAID"}
                    </Badge>
                  </TableCell>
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

export { SalesReportSection };

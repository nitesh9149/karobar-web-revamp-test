"use client";
import { SearchInput } from "@/components/ui/input";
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
import { RemarkHoverCard } from "@/components/remark-hover-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/utils";
import { bankTypes, transactionTypes } from "../static-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import Avatar from "@/components/avatar";

const BankStatementSection = () => {
  const [search, setSearch] = useState("");
  const [transactionType, setTransactionType] = useState(
    transactionTypes[0].value
  );
  const [bankType, setBankType] = useState(bankTypes[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders title="Bank Statement" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="slim"
              placeholder={`Search...`}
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
          <Select value={bankType} onValueChange={setBankType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Transactions" />
            </SelectTrigger>
            <SelectContent className="!min-w-[250px]">
              {bankTypes.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  <div className="flex justify-start gap-2 items-center">
                    <Avatar size="2" fallback="A" src="img/avatar.png" />
                    <SelectItemText>{label}</SelectItemText>
                  </div>{" "}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard amount="10,000" description="Overall Balance" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Particular</TableHead>
                <TableHead>Bank Name</TableHead>
                <TableHead>Notes/Remarks</TableHead>
                <TableHead>Money In</TableHead>
                <TableHead>Money Out</TableHead>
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
                  <TableCell>Bank</TableCell>
                  <TableCell>
                    <RemarkHoverCard remark="Something is written" />
                  </TableCell>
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

export { BankStatementSection };

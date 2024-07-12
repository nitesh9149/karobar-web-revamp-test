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
import { formatDate } from "@/utils";
import { PartiesCombobox } from "@/components/parties-combobox";

const PartyStatementSection = () => {
  const [selectedParty, setSelectedParty] = useState("");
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
        <ReportSectionHeaders title="Party Statement Report" />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <PartiesCombobox
            intent="outline"
            className="w-full sm:max-w-80"
            size="1"
            value={selectedParty}
            onChange={(value) => setSelectedParty(value)}
          />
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
          <ReportCard amount="100" description="Closing Balance" />
          <ReportCard amount="100" type="entries" description="Total Entries" />
          <ReportCard
            amount="500"
            description="Total Sales"
            message="Sales - Sales Return"
          />
          <ReportCard
            amount="500"
            description="Total Purchase"
            message="Purchase - Purchase Return"
          />
          <ReportCard amount="800" description="Money In" />
          <ReportCard amount="200" description="Money Out" />
        </ReportCardWrapper>
        {1 === 1 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Debit</TableHead>
                <TableHead>Credit</TableHead>
                <TableHead>Total Amount</TableHead>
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

export { PartyStatementSection };

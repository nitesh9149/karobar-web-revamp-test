"use client";
import { CalendarIcon, UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { SearchInput } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm, BodyXs, HeadingSm } from "@/components/ui/typography";
import { formatDate, formatNumber } from "@/lib/utils";
import React, { useState } from "react";

export function TransactionTable() {
  const [selectedSortBy, setSelectedSortBy] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(
    transactionTypes[0].value
  );
  const [selectedStaff, setSelectedStaff] = useState(staffs[0].value);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-4">
      <HeadingSm>Transactions Activity</HeadingSm>
      <div className="flex flex-wrap gap-3">
        <div className="w-full sm:max-w-[220px]">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            size="slim"
            placeholder={`Search transaction...`}
          />
        </div>
        <Select
          value={selectedTransaction}
          onValueChange={setSelectedTransaction}
        >
          <SelectTrigger
            aria-description="Filter List Based on Transaction"
            intent="outline"
          >
            <SelectValue placeholder="Transactions" />
          </SelectTrigger>
          <SelectContent className="p-1">
            {transactionTypes.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedStaff} onValueChange={setSelectedStaff}>
          <SelectTrigger
            aria-description="Filter List Based on Staff"
            intent="outline"
          >
            <SelectValue placeholder="Staffs" />
          </SelectTrigger>
          <SelectContent className="p-1">
            {staffs.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              iconEnd={CalendarIcon}
              size="2"
              intent="outline"
              className="text-default-secondary font-normal h-9"
            >
              All Date
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" sideOffset="1">
            <Calendar
              mode="single"
              initialFocus
              selected={selectedDate}
              onSelect={(value) => {
                setSelectedDate(value);
                setCalendarOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        <div className="grow" />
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
              value={selectedSortBy}
              onValueChange={setSelectedSortBy}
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Balance</TableHead>
            <TableHead>Remarks</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(20).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell className="flex flex-col gap-1">
                <BodySm className="text-default"> Purchase #1</BodySm>
                <BodyXs>Hari Basnet</BodyXs>
              </TableCell>
              <TableCell>{formatDate(new Date())}</TableCell>
              <TableCell>Rs. {formatNumber(7000)}</TableCell>
              {/* change based on balance type */}
              <TableCell
                className={
                  idx % 2 === 0 ? "text-primary-hover" : "text-secondary-hover"
                }
              >
                Rs. {formatNumber(7000)}
              </TableCell>
              <TableCell>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <button className="max-w-40 truncate">great job</button>
                  </HoverCardTrigger>
                  <HoverCardContent>
                    <p>great job</p>
                  </HoverCardContent>
                </HoverCard>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const transactionTypes = [
  { label: "All Transaction", value: "all" },
  { label: "Sales", value: "sales" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "paymentIn" },
  { label: "Paymnet Out", value: "paymentOut" },
  { label: "Sales Return", value: "salesReturn" },
  { label: "Purchase Return", value: "purchaseReturn" },
  { label: "Expense", value: "expense" },
  { label: "Add Money", value: "adMoney" },
  { label: "Reduce Money", value: "reduceMoney" },
  { label: "Transfer", value: "transfer" },
];

const staffs = [
  { label: "All Staffs", value: "all" },
  { label: "Staff 1", value: "staff1" },
  { label: "Staff 2", value: "staff2" },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Oldest",
    value: "oldest",
  },
  {
    label: "Amount: Low to High",
    value: "low_to_high",
  },
  {
    label: "Amount: Hight to Low",
    value: "high_to_low",
  },
];

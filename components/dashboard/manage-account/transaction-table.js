"use client";
import { AddExpenseDialog } from "@/components/expenses/add-expense-dialog";
import {
  CrossIcon,
  SearchIcon,
  TrashIcon,
  UnfoldIcon,
} from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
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
import { HeadingSm } from "@/components/ui/typography";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { formatDate, formatNumber } from "@/lib/utils";
import React, { useState } from "react";

export function TransactionTable() {
  const [selectedSortBy, setSelectedSortBy] = useState(null);

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3 items-center">
          <HeadingSm>Transactions Activity</HeadingSm>
          <div className="flex-grow" />
          <ExpandableSearch />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button iconStart={UnfoldIcon} size="2" intent="outline">
                Sort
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
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {new Array(20).fill().map((_, idx) => (
              <TableRow key={idx}>
                <TableCell>Purchase #1</TableCell>
                <TableCell>{formatDate(new Date())}</TableCell>
                <TableCell>Rs. {formatNumber(7000)}</TableCell>
                <TableCell>Rs. {formatNumber(7000)}</TableCell>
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
                <TableCell>
                  <AddExpenseDialog mode="Edit" />

                  <DeleteExpenseItem />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

const DeleteExpenseItem = () => {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              label="Delete Expense Item"
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              size="2"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Item" />
      </Tooltip>
      <AlertDialogContent className="lg:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Expense Item</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-default">
          Are you sure you want to delete the expense Item?
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              Cancel
            </Button>
          </AlertDialogCancel>
          <Button intent="danger" size="2">
            Yes Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const ExpandableSearch = React.forwardRef(function (
  { className, placeholder = "Search", ...props },
  ref
) {
  const [search, setSearch] = useState("");
  const [showSearchInput, setShowSearchInput] = useState(false);
  return (
    <>
      {showSearchInput ? (
        <div className="relative flex items-stretch">
          <div className="pointer-events-none absolute inset-y-0  pl-3 left-0 flex items-center">
            <SearchIcon />
          </div>

          <Input
            ref={ref}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={cn("pl-10 h-auto pr-10", className)}
            placeholder="Search records..."
            {...props}
          />
          <button
            onClick={(event) => {
              event.stopPropagation();
              setSearch("");
            }}
            className="absolute inset-y-0  pr-3 right-0 flex items-center"
          >
            <CrossIcon />
            <VisuallyHidden>Clear Search</VisuallyHidden>
          </button>
        </div>
      ) : (
        <IconButton
          label="Search"
          intent="neutralOutline"
          onClick={() => setShowSearchInput(!showSearchInput)}
        >
          <SearchIcon />
        </IconButton>
      )}
    </>
  );
});

ExpandableSearch.displayName = "ExpandableSearch";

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

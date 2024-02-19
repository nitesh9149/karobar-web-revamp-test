import React, { useState } from "react";
import { HeadingLg } from "../ui/typography";
import {
  CrossIcon,
  EditIcon,
  SearchIcon,
  TrashIcon,
  UnfoldIcon,
} from "../icons";
import { Input } from "../ui/input";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import VisuallyHidden from "../ui/visually-hidden";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { AddExpenseDialog } from "./add-expense-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

export function ExpenseTable() {
  const [selectedSortBy, setSelectedSortBy] = useState(null);

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3">
          <HeadingLg>All Expenses (10)</HeadingLg>
          <div className="flex-grow" />
          <ExpandableSearch />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="2" intent="outline">
                <span aria-hidden>
                  <UnfoldIcon />
                </span>
                <span>Sort</span>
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
              <TableHead>Exp No</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Payment Mode</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Remarks</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {new Array(20).fill().map((_, idx) => (
              <TableRow key={idx}>
                <TableCell>1002</TableCell>
                <TableCell>{formatDate(new Date())}</TableCell>
                <TableCell>Cash</TableCell>
                <TableCell>Rs. {formatNumber(7000)}</TableCell>
                <TableCell>
                  <p className="whitespace-nowrap">
                    Lorem, ipsum dolor sit amet...
                  </p>
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger>
                      <AddExpenseDialog mode="Edit" />
                    </TooltipTrigger>
                    <TooltipContent title="Edit Item" />
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <DeleteExpenseItem />
                    </TooltipTrigger>
                    <TooltipContent title="Delete Item" />
                  </Tooltip>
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
      <AlertDialogTrigger>
        <IconButton
          label="Delete Expense Item"
          intent="ghost"
          className="text-icon-error hover:text-icon-error"
          size="2"
        >
          <TrashIcon />
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContent className="lg:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Category</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-default">
          Are you sure you want to delete the expense Item?
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-4">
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

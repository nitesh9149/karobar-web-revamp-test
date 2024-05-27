import React, { useState } from "react";
import {
  CalendarIcon,
  EditIcon,
  TrashIcon,
  UnfoldIcon,
} from "@/components/icons";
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
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { IconButton } from "@/components/ui/icon-button";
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
  SelectItemText,
  SelectItemWithItemText,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodySm, BodyXs, HeadingSm } from "@/components/ui/typography";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate, formatNumber } from "@/utils";
import { useTransactions } from "@/query-mutations/transaction";
import { useRouter } from "next/router";
import RemarkHoverCard from "../remark-hover-card";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import DateTooltip from "../date-tooltip";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";

export function Transactions() {
  const [selectedStaff, setSelectedStaff] = useState(staffs[0].value);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [selectedSortBy, setSelectedSortBy] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(
    transactionTypes[0].value
  );

  console.log({ search, debouncedSearch });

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
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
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
                <SelectItemText>{label}</SelectItemText>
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
      <TransactionTable />
    </div>
  );
}

function TransactionTable() {
  const accountId = useRouter().query.id;
  const currencyFormatter = useCurrencyPositionFormatter();
  const transactionQuery = useTransactions({ from_account: accountId });
  return (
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
        {transactionQuery.data?.results?.map((transaction, idx) => {
          console.log({ transaction });
          return (
            <TableRow key={idx}>
              <TableCell className="flex flex-col gap-1">
                <BodySm className="text-default">
                  {transaction.type_name}
                </BodySm>
                <BodyXs>Hari Basnet</BodyXs>
              </TableCell>

              <TableCell>
                <DateTooltip date={transaction.date} />
              </TableCell>
              <TableCell>
                {currencyFormatter(transaction.total_amount)}
              </TableCell>
              {/* change based on balance type */}
              <TableCell
                className={
                  idx % 2 === 0 ? "text-primary-hover" : "text-secondary-hover"
                }
              >
                {currencyFormatter(transaction.balance_amount)}
              </TableCell>
              <TableCell>
                {transaction.note ? (
                  <RemarkHoverCard remark={transaction.note} />
                ) : (
                  TABLE_FALLBACK_TEXT
                )}
              </TableCell>
              <TableCell className="space-x-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton intent="ghost" size="2">
                      <EditIcon />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent title="Edit Transaction" />
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton
                      intent="ghost"
                      size="2"
                      className="text-icon-error hover:text-icon-error"
                    >
                      <TrashIcon />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent title="Delete Transaction" />
                </Tooltip>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

const TransactionEmptySection = () => {
  return (
    <Empty className="w-full h-full flex flex-col items-center justify-center gap-6 py-10">
      <span aria-hidden>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="200"
          height="226"
          fill="none"
          viewBox="0 0 200 226"
        >
          <path
            fill="url(#paint0_linear_3081_35597)"
            d="M100 213.302c55.228 0 100-44.907 100-100.302 0-55.394-44.772-100.3-100-100.3S0 57.605 0 113c0 55.395 44.772 100.302 100 100.302z"
          ></path>
          <g filter="url(#filter0_d_3081_35597)">
            <path
              fill="#fff"
              d="M157.333 70.205H42.667C38.985 70.205 36 73.2 36 76.892v140.422c0 3.693 2.985 6.686 6.667 6.686h114.666c3.682 0 6.667-2.993 6.667-6.686V76.892c0-3.693-2.985-6.687-6.667-6.687z"
            ></path>
          </g>
          <path
            fill="#D0D5DD"
            d="M86.667 90.266H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.797 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 107.65H52c-2.21 0-4 1.797-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 126.375H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 143.76H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 162.482H52c-2.21 0-4 1.797-4 4.012a4.007 4.007 0 004 4.013h34.667c2.209 0 4-1.797 4-4.013a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 179.867H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <g filter="url(#filter1_d_3081_35597)">
            <path
              fill="#98A2B3"
              d="M157.333 2H42.667C38.985 2 36 4.994 36 8.687v40.12c0 3.693 2.985 6.687 6.667 6.687h114.666c3.682 0 6.667-2.994 6.667-6.687V8.687C164 4.994 161.015 2 157.333 2z"
            ></path>
          </g>
          <path
            fill="#EAECF0"
            d="M86.667 16.71H52c-2.21 0-4 1.797-4 4.013a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#fff"
            d="M110.667 34.096H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <defs>
            <filter
              id="filter0_d_3081_35597"
              width="140"
              height="165.795"
              x="30"
              y="61.205"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <filter
              id="filter1_d_3081_35597"
              width="140"
              height="65.494"
              x="30"
              y="-7"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <linearGradient
              id="paint0_linear_3081_35597"
              x1="100"
              x2="100"
              y1="12.699"
              y2="213.302"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EAECF0"></stop>
              <stop offset="1" stopColor="#EAECF0"></stop>
            </linearGradient>
          </defs>
        </svg>
      </span>
      <div className="max-w-96">
        <EmptyTitle>No Transaction Found Yet!</EmptyTitle>
        <EmptyDescription>
          There&apos;s no transactions to display at the moment. Let&apos;s get
          started!{" "}
        </EmptyDescription>
      </div>
    </Empty>
  );
};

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

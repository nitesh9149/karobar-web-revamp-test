import { EditIcon, TrashIcon, UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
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
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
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
  TableSkeleton,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodySm, BodyXs, HeadingSm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTransactions } from "@/query-mutations/transaction";
import { useRouter } from "next/router";
import React, { useState } from "react";
import RemarkHoverCard from "../remark-hover-card";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import DateTooltip from "../date-tooltip";
import { useDebounce } from "@/hooks/use-debounce";
import { DateRangeFilter } from "../date-range-filter";
import { format } from "date-fns";
import { useStaffList } from "@/query-mutations/staffs";

const ALL_TRANSACTIONS = "all_transactions";

export function Transactions() {
  const accountId = useRouter().query.id;
  const dateFormatter = useDateFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();

  const [search, setSearch] = useState("");
  const [staff, setStaff] = useState(undefined);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedRange, setSelectedRange] = useState({
    from: undefined,
    to: undefined,
  });
  const [transactionType, setTransactionType] = useState(ALL_TRANSACTIONS);

  const debouncedSearch = useDebounce(search);
  const transactionsQuery = useTransactions({
    from_account: accountId,
    search: debouncedSearch,
    ordering: sortBy,
    type: transactionType === ALL_TRANSACTIONS ? null : transactionType,
    start_date: selectedRange.from
      ? format(new Date(selectedRange.from), "yyyy-MM-dd")
      : null,
    staff,
    end_date: selectedRange.to
      ? format(new Date(selectedRange.to), "yyyy-MM-dd")
      : null,
  });

  return (
    <div className="space-y-4">
      <HeadingSm>
        Transactions Activity ({transactionsQuery?.data?.count ?? 0})
      </HeadingSm>
      <div className="flex flex-wrap gap-3">
        <div className="w-full sm:max-w-[220px]">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            size="slim"
            placeholder={`Search transaction...`}
          />
        </div>
        <Select value={transactionType} onValueChange={setTransactionType}>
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

        <StaffSelect value={staff} onChange={setStaff} />

        <DateRangeFilter
          side="left"
          selected={selectedRange}
          onSelect={setSelectedRange}
        />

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
            <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
              {sortByOptions.map(({ label, value }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {!transactionsQuery.isLoading &&
      !transactionsQuery?.data?.results?.length ? (
        <TransactionEmptySection />
      ) : (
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
            {transactionsQuery.isLoading ? (
              <TableSkeleton col={6} />
            ) : (
              transactionsQuery.data.results?.map((transaction, idx) => {
                console.log({ transaction });
                return (
                  <TableRow key={idx}>
                    <TableCell className="flex flex-col gap-1">
                      <BodySm className="text-default">
                        {transaction.type_name} {`#${transaction.number}`}
                      </BodySm>
                      <BodyXs>
                        {transaction.party_details?.name ?? TABLE_FALLBACK_TEXT}
                      </BodyXs>
                    </TableCell>
                    <TableCell>
                      <DateTooltip date={dateFormatter(transaction.date)} />
                    </TableCell>
                    <TableCell>
                      {currencyFormatter(transaction.total_amount)}
                    </TableCell>
                    <TableCell
                      className={
                        idx % 2 === 0
                          ? "text-primary-hover"
                          : "text-secondary-hover"
                      }
                    >
                      {currencyFormatter(transaction.balance_amount)}
                    </TableCell>
                    <TableCell>
                      {transaction?.note ? (
                        <RemarkHoverCard remark={transaction?.note} />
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
              })
            )}
          </TableBody>
        </Table>
      )}
    </div>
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
  { label: "All Transactions", value: ALL_TRANSACTIONS },
  { label: "Opening Balance", value: "party-opening-balance" },
  { label: "Account Opening Balance", value: "account-opening-balance" },
  { label: "Opening Stock", value: "opening" },
  { label: "Add Cash", value: "add-cash" },
  { label: "Reduce Cash", value: "reduce-cash" },
  { label: "Add Bank Money", value: "add-money" },
  { label: "Reduce Bank Money", value: "reduce-money" },
  { label: "Transfer Balance", value: "transfer-balance" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Income", value: "income" },
  { label: "Expense", value: "expense" },
  { label: "Sale Invoice", value: "sale" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Quotation", value: "estimate" },
  { label: "Purchase", value: "purchase" },
  { label: "Purchase Return", value: "purchase-return" },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "date",
  },
  {
    label: "Oldest",
    value: "-date",
  },
  {
    label: "Amount: Low to High",
    value: "amount",
  },
  {
    label: "Amount: High to Low",
    value: "-amount",
  },
];

function StaffSelect({ value, onChange }) {
  const { data } = useStaffList();

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent="outline">
        <SelectValue placeholder="All Staffs" />
      </SelectTrigger>
      <SelectContent className="p-1">
        {data?.map((staff) => (
          <SelectItem key={staff.idx} value={staff.idx}>
            <SelectItemText>{staff.name}</SelectItemText>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

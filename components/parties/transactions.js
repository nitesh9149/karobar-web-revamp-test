import React, { Fragment, useState } from "react";
import { HeadingLg } from "../ui/typography";
import { CrossIcon, PlusIcon, SearchIcon, UnfoldIcon } from "../icons";
import { Input } from "../ui/input";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuIcon,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { Badge } from "../ui/badge";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import VisuallyHidden from "../ui/visually-hidden";

const SORT_BY_KEY = "Sort By";
const FILTER_BY_KEY = "Filter By";

export function Transactions() {
  const [selectedSortBy, setSelectedSortBy] = useState(null);
  const [selectedFilterBy, setSelectedFilterBy] = useState(null);

  const accessRespectiveDropdownState = {
    [SORT_BY_KEY]: {
      state: selectedSortBy,
      updater: setSelectedSortBy,
    },
    [FILTER_BY_KEY]: {
      state: selectedFilterBy,
      updater: setSelectedFilterBy,
    },
  };

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3">
          <HeadingLg>Transactions (13)</HeadingLg>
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
            <DropdownMenuContent>
              {sortByOptions.map(({ label, options }) => (
                <Fragment key={label}>
                  <DropdownMenuLabel>{label}</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={accessRespectiveDropdownState[label].state}
                    onValueChange={accessRespectiveDropdownState[label].updater}
                  >
                    {options.map(({ label, value }) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator />
                </Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="2">
                <span aria-hidden>
                  <PlusIcon />
                </span>
                <span>Add Transaction</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {addTransactionOptions.map(({ label, value, Icon }) => (
                <DropdownMenuItem key={value}>
                  <DropdownMenuIcon>
                    <Icon />
                  </DropdownMenuIcon>
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {new Array(20).fill().map((_, idx) => (
              <TableRow key={idx}>
                <TableCell>Payment In #1</TableCell>
                <TableCell>{formatDate(new Date())}</TableCell>
                <TableCell>Rs. {formatNumber(50000)}</TableCell>
                <TableCell>
                  <Badge
                    intent={idx % 2 ? "primarySoft" : "secondarySoft"}
                    size="2"
                  >
                    {idx % 2 ? "PAID" : "UNPAID"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <p className="text-primary">Rs. {formatNumber(40000)}</p>
                </TableCell>
                <TableCell>
                  <p className="whitespace-nowrap">
                    Lorem, ipsum dolor sit amet consectetur adipisicing elit.
                    Asperiores non possimus fugit minus, harum maxime in sit
                    similique!
                  </p>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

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

const addTransactionOptions = [
  {
    label: "Sales Invoice",
    value: "sales_invoice",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25699"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25699)">
            <path
              fill="currentcolor"
              d="M9.5 14.267a1.29 1.29 0 01-.95.383 1.29 1.29 0 01-.95-.383L1.734 8.4a1.384 1.384 0 01-.4-.967V2.667c0-.367.13-.68.391-.942.261-.261.575-.392.942-.392h4.767a1.384 1.384 0 01.967.4l5.866 5.884c.255.255.383.57.383.941 0 .373-.128.686-.383.942L9.5 14.267zm-.95-.934l4.767-4.766-5.883-5.9H2.667v4.766l5.883 5.9zm-4.217-8a.964.964 0 00.709-.291.964.964 0 00.292-.709.964.964 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.292.708c0 .278.098.514.292.709.195.194.43.291.708.291z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Purchase",
    value: "purchase",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25708"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25708)">
            <path
              fill="currentcolor"
              d="M4.667 14.667c-.367 0-.681-.13-.942-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.942-.392.366 0 .68.13.941.392.261.26.392.575.392.941 0 .367-.13.68-.392.942a1.284 1.284 0 01-.941.392zm6.666 0c-.367 0-.68-.13-.941-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392.367 0 .68.13.942.392.26.26.391.575.391.941 0 .367-.13.68-.391.942a1.284 1.284 0 01-.942.392zM4.1 4l1.6 3.333h4.667L12.2 4H4.1zm-.633-1.333H13.3c.255 0 .45.114.583.341a.672.672 0 01.017.692l-2.367 4.267a1.336 1.336 0 01-.492.516c-.205.123-.43.184-.675.184H5.4L4.666 10H12c.189 0 .347.064.475.192a.645.645 0 01.191.475.645.645 0 01-.191.475.645.645 0 01-.475.191H4.667c-.5 0-.878-.22-1.134-.658-.255-.439-.266-.875-.033-1.308l.9-1.634L2 2.667h-.667a.645.645 0 01-.475-.192A.645.645 0 01.667 2c0-.189.063-.347.191-.475a.645.645 0 01.475-.192h1.084a.67.67 0 01.35.1.621.621 0 01.25.284l.45.95z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Payment In",
    value: "payment_in",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="#65636D" d="M11.84 1.87v5.12-5.12z"></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 1.87v5.12M13.889 4.941L11.84 6.99 9.792 4.941"
          ></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1.6 6.38h2.157a1.92 1.92 0 110 3.84H1.6"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Payment Out",
    value: "payment_out",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="#65636D" d="M11.84 6.99V1.87v5.12z"></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 6.99V1.87M9.792 3.917l2.049-2.048 2.048 2.048M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1.6 6.38h2.157a1.92 1.92 0 110 3.84H1.6"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Sales Return",
    value: "sales_return",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="14"
          fill="none"
          viewBox="0 0 12 14"
        >
          <path
            fill="#65636D"
            fillRule="evenodd"
            d="M7.217 13.817c.377 0 .694-.128.95-.384L11.1 10.5H9.217l-2 2-5.884-5.9V1.833H6.1L8.76 4.5h1.896L7.066.9A1.384 1.384 0 006.1.5H1.333C.967.5.653.63.392.892A1.284 1.284 0 000 1.833V6.6c0 .189.036.367.108.533.073.167.17.311.292.434l5.867 5.866c.255.256.572.384.95.384zM3.708 4.208A.964.964 0 013 4.5a.964.964 0 01-.708-.292A.964.964 0 012 3.5c0-.278.097-.514.292-.708A.964.964 0 013 2.5c.278 0 .514.097.708.292.195.194.292.43.292.708a.964.964 0 01-.292.708z"
            clipRule="evenodd"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Purchase Return",
    value: "purchase_return",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            fill="#65636D"
            fillRule="evenodd"
            d="M3.983 14.313c.234.236.516.354.847.354.33 0 .614-.117.85-.35.235-.234.353-.516.353-.847 0-.33-.116-.614-.35-.85a1.147 1.147 0 00-.846-.353c-.331 0-.615.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zm6.733 0c.234.236.516.354.847.354.331 0 .614-.117.85-.35.236-.234.354-.516.354-.847 0-.33-.117-.614-.35-.85a1.147 1.147 0 00-.847-.353c-.33 0-.614.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zM1.534 2.333h.8l2.467 5.4L3.733 9.7c-.189.344-.174.683.045 1.017.218.333.537.5.955.5h7.534a.487.487 0 00.5-.498.488.488 0 00-.144-.358.482.482 0 00-.356-.144H4.583l.934-1.734h5.05c.232 0 .445-.064.64-.191.195-.128.354-.298.476-.509L14 3.45a.459.459 0 00-.008-.483.469.469 0 00-.43-.234.481.481 0 00-.429.25L10.6 7.4H5.8L3.1 1.617a.456.456 0 00-.18-.21.504.504 0 00-.27-.074H1.533a.488.488 0 00-.5.497c0 .143.048.262.144.359a.482.482 0 00.356.144zM5.5 4.01v-.026a.603.603 0 000 .026z"
            clipRule="evenodd"
          ></path>
          <path fill="#65636D" d="M10 4H6h4z"></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M10 4H6M7.5 5.5L6 4l1.5-1.5"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Quotation",
    value: "quotation",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25763"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25763)">
            <path
              fill="currentcolor"
              d="M11.333 13.333a.32.32 0 00.234-.1.32.32 0 00.1-.233v-2a.32.32 0 00-.1-.233.32.32 0 00-.467 0A.32.32 0 0011 11v2a.32.32 0 00.1.233.32.32 0 00.233.1zm0-3.333a.32.32 0 00.234-.1.32.32 0 000-.467.32.32 0 00-.467 0 .32.32 0 000 .467.32.32 0 00.233.1zm-6-.667h1.784c.122-.255.264-.494.425-.716.16-.223.341-.428.541-.617h-2.75a.645.645 0 00-.475.192.645.645 0 00-.191.475c0 .189.064.347.191.475a.645.645 0 00.475.191zm0 2.667h1.384a4.487 4.487 0 010-1.333H5.333a.645.645 0 00-.475.191.645.645 0 00-.191.475c0 .19.064.348.191.475a.645.645 0 00.475.192zm-2 2.667c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 13.333V2.667c0-.367.13-.68.392-.942.26-.261.575-.392.941-.392h4.784a1.316 1.316 0 01.933.384l3.233 3.233a1.318 1.318 0 01.383.933v.984a4.248 4.248 0 00-.65-.15 4.602 4.602 0 00-.683-.05V6H8.667a.645.645 0 01-.475-.192A.645.645 0 018 5.333V2.667H3.333v10.666h3.784a4.396 4.396 0 00.967 1.333h-4.75zm8-6.667c.923 0 1.709.325 2.359.975.65.65.975 1.436.975 2.358 0 .923-.325 1.709-.975 2.359-.65.65-1.436.975-2.359.975a3.213 3.213 0 01-2.358-.975A3.213 3.213 0 018 11.333c0-.922.325-1.708.975-2.358A3.213 3.213 0 0111.333 8z"
            ></path>
          </g>
        </svg>
      );
    },
  },
];

const sortByOptions = [
  {
    label: SORT_BY_KEY,
    options: [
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
    ],
  },

  {
    label: FILTER_BY_KEY,
    options: [
      {
        label: "All Transactions",
        value: "all_transactions",
      },
      {
        label: "Sales",
        value: "sales",
      },
      {
        label: "Purchase",
        value: "purchase",
      },
      {
        label: "Payment In",
        value: "payment_in",
      },

      {
        label: "Payment Out",
        value: "payment_out",
      },
      {
        label: "Sales Return",
        value: "sales_return",
      },
      {
        label: "Purchase Return",
        value: "purchase_return",
      },
      {
        label: "Quotation",
        value: "quotation",
      },
    ],
  },
];

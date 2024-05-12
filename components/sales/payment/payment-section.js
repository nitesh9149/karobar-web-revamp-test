"use client";
import { PdfIcon, PlusIcon, UnfoldIcon } from "@/components/icons";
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
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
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
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToggle } from "@/hooks/use-toggle";
import { PaymentDialogs } from "./payment-dialogs";
import { DateRangeFilter } from "@/components/date-range-filter";
import { formatDate } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { getBusinessAccounts } from "@/services/business";
import { getPaymentList } from "@/services/transactions";
import { PaymentActions } from "./payment-actions";
import { format } from "date-fns";
import { TransactionNotFoundSection } from "../transaction-not-found";

export const PaymentSection = ({ type = "Payment In" }) => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    to: undefined,
  });
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("all");
  const { data: paymentMethods } = useQuery({
    queryKey: ["business", "accounts"],
    staleTime: Infinity,
    queryFn: getBusinessAccounts,
  });
  const [showPaymentDialog, togglePaymentDialog] = useToggle();

  const { data: paymentsData } = useQuery({
    queryKey: [
      "payment",
      "list",
      type,
      search,
      sortBy,
      selectedPaymentMode,
      selectedDate,
    ],
    staleTime: Infinity,
    placeholderData: (prev) => prev,
    queryFn: () =>
      getPaymentList({
        type: type === "Payment In" ? "payment-in" : "payment-out",
        search,
        ordering: sortBy,
        from_account:
          selectedPaymentMode === "all" ? null : selectedPaymentMode,
        start_date: selectedDate?.from
          ? format(new Date(selectedDate.from), "yyyy-MM-dd")
          : "",
        end_date: selectedDate?.to
          ? format(new Date(selectedDate.to), "yyyy-MM-dd")
          : "",
      }),
  });

  // if (!paymentsData?.count > 0)
  //   return (
  //     <PaymentEmptySection
  //       type={type}
  //       togglePaymentDialog={togglePaymentDialog}
  //     />
  //   );

  return (
    <div className="h-full pb-6">
      <div className="flex flex-col sm:flex-row justify-start sm:justify-between items=start sm:items-center pb-6 gap-y-2">
        <HeadingLg>
          {type} ({paymentsData?.count ?? 0})
        </HeadingLg>
        <Button size="2" iconStart={PlusIcon} onClick={togglePaymentDialog}>
          Add {type}
        </Button>
      </div>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onValueChange={(value) => setSearch(value)}
              size="slim"
              placeholder={`Search ${type.toLowerCase()} ...`}
            />
          </div>
          <Select
            value={selectedPaymentMode}
            onValueChange={setSelectedPaymentMode}
          >
            <SelectTrigger
              aria-description="Filter List Based on Payment Mode"
              intent="outline"
              className="h-9 bg-background text-default-secondary text-14 font-normal"
            >
              <SelectValue placeholder="Payent Methods" />
            </SelectTrigger>
            <SelectContent className="p-1">
              <SelectItemWithItemText value="all">
                All Payment Modes
              </SelectItemWithItemText>
              {paymentMethods?.results?.map(({ idx, account_name }) => (
                <SelectItemWithItemText key={idx} value={idx}>
                  {account_name}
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
        {paymentsData?.results?.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt No.</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Payment Mode</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentsData?.results?.map((payment) => (
                <TableRow key={payment.idx}>
                  <TableCell>{payment.number.replace("/", "")}</TableCell>
                  <TableCell>{payment.party_name}</TableCell>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger>
                        {formatDate(payment.date)}
                      </TooltipTrigger>
                      <TooltipContent
                        title={formatDate(payment.date, "dd MMM yyyy h:mm a")}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell>{payment.from_account_name}</TableCell>
                  <TableCell>{payment.total_amount}</TableCell>
                  <TableCell className="flex gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <IconButton
                          href={`/sales/preview-invoice?paymentId=${payment.idx}`}
                          intent="ghost"
                        >
                          <PdfIcon />
                        </IconButton>
                      </TooltipTrigger>
                      <TooltipContent title="Preview Receipt" />
                    </Tooltip>
                    <PaymentActions type={type} paymentDetails={payment} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <TransactionNotFoundSection />
        )}
      </div>
      <PaymentDialogs
        showPaymentDialog={showPaymentDialog}
        type={type}
        togglePaymentDialog={togglePaymentDialog}
      />
    </div>
  );
};

const PaymentEmptySection = ({ togglePaymentDialog, type }) => {
  return (
    <Empty className="w-full pt-[88px] flex flex-col items-center justify-center gap-6">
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
        <EmptyTitle>Add your first {type}</EmptyTitle>
        <EmptyDescription>
          Click on the Add {type} button and start managing your transactions.
        </EmptyDescription>
        <EmptyFooter>
          <Button size="2" iconStart={PlusIcon} onClick={togglePaymentDialog}>
            Add {type}
          </Button>
        </EmptyFooter>
      </div>
    </Empty>
  );
};

const sortByOptions = [
  { label: "Latest", value: "-date" },
  { label: "Oldest", value: "date" },
  { label: "Amount: Low - High", value: "total_amount" },
  { label: "Amount: High - Low", value: "-total_amount" },
];

const paymentInData = [
  {
    receiptNumber: "283",
    partyName: "Party ",
    date: "2023 sep 25",
    paymentMode: "Cash",
    amount: "Rs.75000",
  },
  {
    receiptNumber: "203",
    partyName: "Party Name",
    date: "2022 dec 25",
    paymentMode: "Wallet",
    amount: "Rs.7500",
  },
  {
    receiptNumber: "231",
    partyName: "Party 5",
    date: "2023 sep 25",
    paymentMode: "Cash",
    amount: "Rs.35000",
  },
  {
    receiptNumber: "230",
    partyName: "Party 1",
    date: "2021 oct 25",
    paymentMode: "Bank",
    amount: "Rs.5000",
  },
  {
    receiptNumber: "123",
    partyName: "Party 1",
    date: "2023 sep 25",
    paymentMode: "Cash",
    amount: "Rs.25000",
  },
];

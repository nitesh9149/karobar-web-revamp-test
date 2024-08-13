import React, { Fragment, useState } from "react";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { NoResultsIcon, PlusIcon, UnfoldIcon } from "@/components/icons";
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
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ExpandableSearch } from "@/components/expandable-search";
import { DateTooltip } from "@/components/date-tooltip";
import { RemarkHoverCard } from "@/components/hover-cards";
import { useRouter } from "next/router";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { useDebounce } from "@/hooks/use-debounce";
import { getInvoiceStatus, incrementSerialNumber } from "@/utils";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { usePartyDetail } from "../queries-mutations";
import {
  PaymentForm,
  PaymentDialogContent,
  PAYMENT_TYPE,
  PAYMENT_TYPE_TITLE,
} from "@/components/sales/payment/payment-form";
import {
  useInfiniteTransactions,
  useSerialNumbers,
} from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  PartyOpeningBalanceDialogContent,
  PartyOpeningBalanceForm,
} from "./party-opening-balance";
import { getPartyStatus } from "../utils";
import { BALANCE_CLASSNAME_MAPPINGS } from "../constants";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const ALL_TRANSACTIONS = "all_transactions";

function PartiesRelatedTransactions() {
  const router = useRouter();
  const partyId = router.query.id;

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const [filterBy, setFilterBy] = useState(ALL_TRANSACTIONS);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const { data: paymentAccounts } = usePaymentAccounts({
    refetchOnMount: false,
  });

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      search: debouncedQuery,
      party: partyId,
      ordering: sortBy,
      type: filterBy === ALL_TRANSACTIONS ? null : filterBy,
    });

  const totalTransactionsCount = data?.pages?.[0]?.count ?? 0;
  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableRef, fetchMoreOnBottomReached] = useFetchNextDataOnBottomReached({
    fetchNextPage,
    isFetching,
    totalDbRowCount: totalTransactionsCount,
    totalFetchedCount: transactions.length,
  });

  const {
    data: serialNumbers,
    isLoading: isSerialLoading,
    isFetching: isSerialFetching,
  } = useSerialNumbers();

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3">
          <HeadingLg>Transactions ({totalTransactionsCount})</HeadingLg>
          <div className="flex-grow" />
          <ExpandableSearch value={query} onChange={setQuery} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button iconStart={UnfoldIcon} size="2" intent="outline">
                Sort
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator />

              <DropdownMenuLabel>Filter By</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={filterBy}
                onValueChange={setFilterBy}
              >
                {filterByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <AddTransactionDropdownMenu
            serialNumbers={serialNumbers}
            isSerialLoading={isSerialLoading}
          />
        </div>

        {!isLoading && !transactions?.length ? (
          <Empty className="flex items-center flex-col max-w-[400px]">
            <figure className="mb-2.5 mt-5">
              <NoResultsIcon />
            </figure>
            <EmptyTitle>No Transactions Found</EmptyTitle>
            <EmptyDescription>
              Try searching for other keywords
            </EmptyDescription>
          </Empty>
        ) : (
          <Table
            ref={tableRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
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
              {isLoading ? (
                <TableSkeleton row={5} col={6} />
              ) : (
                transactions?.map((transaction) => (
                  <PartyTransactionRow
                    key={transaction.idx}
                    transaction={transaction}
                    paymentAccounts={paymentAccounts}
                    serialNumbers={serialNumbers}
                    isSerialLoading={isSerialLoading || isSerialFetching}
                  />
                ))
              )}
              {isFetchingNextPage && <TableSkeleton row={2} col={6} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function PartyTransactionRow({
  transaction,
  paymentAccounts,
  serialNumbers,
  isSerialLoading,
}) {
  const [open, setOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();

  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);

  const {
    party_net_balance,
    used_amount,
    total_amount,
    number,
    type,
    date,
    note,
    type_name,
    image_1,
    image_2,
    image_3,
  } = transaction;

  const status = getInvoiceStatus(total_amount, used_amount);
  const partyStatus = getPartyStatus(party_net_balance);

  const transactionTypesWithoutUserAddedSerialNumber = [
    "party-opening-balance",
    "add-money",
    "reduce-money",
    "transfer-balance",
  ];

  return (
    <Fragment>
      <TableRow className="cursor-pointer" onClick={() => setOpen(true)}>
        <TableCell>
          <div className="flex flex-col gap-1">
            <BodySm>
              {type_name}{" "}
              {transactionTypesWithoutUserAddedSerialNumber.includes(type)
                ? null
                : `#${number}`}
            </BodySm>
            <ImageGridWithPreviews images={[image_1, image_2, image_3]} />
          </div>
        </TableCell>
        <TableCell>
          <DateTooltip date={new Date(date)} />
        </TableCell>
        <TableCell>{currencyFormatter(Math.abs(total_amount))}</TableCell>

        <TableCell>
          {type === "party-opening-balance" ||
          type === "payment-in" ||
          type === "payment-out" ? (
            TABLE_FALLBACK_TEXT
          ) : (
            <Badge
              size="2"
              intent={
                status === "PAID"
                  ? "primarySoft"
                  : status === "UNPAID"
                  ? "errorSoft"
                  : "cyanSoft"
              }
            >
              {status}
            </Badge>
          )}
        </TableCell>
        <TableCell className={BALANCE_CLASSNAME_MAPPINGS[partyStatus]}>
          {currencyFormatter(Math.abs(party_net_balance))}
        </TableCell>
        <TableCell>
          {note ? <RemarkHoverCard remark={note} /> : TABLE_FALLBACK_TEXT}
        </TableCell>
      </TableRow>

      {"party-opening-balance" === transaction.type && (
        <Dialog open={open} onOpenChange={setOpen}>
          <PartyOpeningBalanceDialogContent
            hidden={deleteConfirmationDialogOpen}
          >
            <PartyOpeningBalanceForm
              initialDisabledView
              date={transaction.date}
              balance={transaction.total_amount}
              partyName={transaction.party_details.name}
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              afterSuccess={() => setOpen(false)}
            />
          </PartyOpeningBalanceDialogContent>
        </Dialog>
      )}

      {["payment-in", "payment-out"].includes(transaction.type) && (
        <Dialog open={open} onOpenChange={setOpen}>
          <PaymentDialogContent
            isEditMode
            type={transaction.type}
            hidden={deleteConfirmationDialogOpen}
            isSerialLoading={isSerialLoading}
          >
            <PaymentForm
              initialDisableField={true}
              paymentDetails={transaction}
              paymentMethods={paymentAccounts}
              closeDialog={() => setOpen(false)}
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              serialNumbers={serialNumbers}
            />
          </PaymentDialogContent>
        </Dialog>
      )}
    </Fragment>
  );
}

function AddTransactionDropdownMenu({ serialNumbers, isSerialLoading }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [paymentInDialogOpen, setPaymentInDialogOpen] = useState(false);
  const [paymentOutDialogOpen, setPaymentOutDialogOpen] = useState(false);

  const router = useRouter();
  const partyId = router.query.id;
  const { data: partyDetails } = usePartyDetail(partyId);

  return (
    <Fragment>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button iconStart={PlusIcon} size="2">
            Add Transaction
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          hidden={paymentInDialogOpen || paymentOutDialogOpen}
          align="end"
        >
          <PaymentInOutDropdownMenuItem
            type={PAYMENT_TYPE.paymentIn}
            open={paymentInDialogOpen}
            setOpen={setPaymentInDialogOpen}
            paymentDetails={{
              party: partyDetails?.idx,
              party_details: {
                name: partyDetails?.name,
                balance: partyDetails?.balance || 0,
              },
            }}
            setDropdownOpen={setDropdownOpen}
          />

          <PaymentInOutDropdownMenuItem
            serialNumbers={serialNumbers}
            isSerialLoading={isSerialLoading}
            type={PAYMENT_TYPE.paymentOut}
            paymentDetails={{
              party: partyDetails?.idx,
              party_details: {
                name: partyDetails?.name,
                balance: partyDetails?.balance || 0,
              },
            }}
            open={paymentOutDialogOpen}
            setOpen={setPaymentOutDialogOpen}
            setDropdownOpen={setDropdownOpen}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </Fragment>
  );
}

function PaymentInOutDropdownMenuItem({
  type,
  open,
  setOpen,
  setDropdownOpen,
  paymentDetails,
  serialNumbers,
  isSerialLoading,
}) {
  const { data: paymentAccounts } = usePaymentAccounts();
  const serialNumber = useIncrementSerialNumber({ data: serialNumbers, type });
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (open === false) {
          setDropdownOpen(false);
        }
        setOpen(open);
      }}
    >
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <DropdownMenuIcon>
            {type === PAYMENT_TYPE.paymentIn ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <path fill="currentColor" d="M11.84 1.87v5.12-5.12z"></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M11.84 1.87v5.12M13.889 4.941L11.84 6.99 9.792 4.941"
                ></path>
                <path
                  stroke="currentColor"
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
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <path fill="#65636D" d="M11.84 6.99V1.87v5.12z"></path>
                <path
                  stroke="currentColor"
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
            )}
          </DropdownMenuIcon>
          {PAYMENT_TYPE_TITLE[type]}
        </DropdownMenuItem>
      </DialogTrigger>

      <PaymentDialogContent
        title={`Add ${PAYMENT_TYPE_TITLE[type]}`}
        isSerialLoading={isSerialLoading}
      >
        <PaymentForm
          serialNumber={serialNumber}
          serialNumbers={serialNumbers}
          type={type}
          paymentDetails={paymentDetails}
          paymentMethods={paymentAccounts}
          closeDialog={() => {
            setOpen(false);
            setDropdownOpen(false);
          }}
        />
      </PaymentDialogContent>
    </Dialog>
  );
}

export { PartiesRelatedTransactions };

// datas
const sortByOptions = [
  {
    label: "Latest",
    value: "-date",
  },
  {
    label: "Oldest",
    value: "date",
  },
  {
    label: "Amount: Low to High",
    value: "abs_total_amount",
  },
  {
    label: "Amount: High to Low",
    value: "-abs_total_amount",
  },
];

const filterByOptions = [
  { label: "All Transactions", value: ALL_TRANSACTIONS },
  { label: "Sales", value: "sale" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Quotation", value: "estimate" },
];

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
            <path fill="currentColor" d="M0 0H16V16H0z"></path>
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
            <path fill="currentColor" d="M0 0H16V16H0z"></path>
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
    value: "payment-in",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="currentColor" d="M11.84 1.87v5.12-5.12z"></path>
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 1.87v5.12M13.889 4.941L11.84 6.99 9.792 4.941"
          ></path>
          <path
            stroke="currentColor"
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
    value: "payment-out",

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
            stroke="currentColor"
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
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M8.217 14.817c.377 0 .694-.128.95-.384L12.1 11.5h-1.883l-2 2-5.884-5.9V2.833H7.1L9.76 5.5h1.896l-3.59-3.6a1.384 1.384 0 00-.966-.4H2.333c-.366 0-.68.13-.941.392A1.284 1.284 0 001 2.833V7.6c0 .189.036.367.108.533.073.167.17.311.292.434l5.867 5.866c.255.256.572.384.95.384zM4.708 5.208A.964.964 0 014 5.5a.964.964 0 01-.708-.292A.964.964 0 013 4.5c0-.278.097-.514.292-.708A.964.964 0 014 3.5c.278 0 .514.097.708.292.195.194.292.43.292.708a.964.964 0 01-.292.708z"
            clipRule="evenodd"
          ></path>
          <path
            fill="currentColor"
            d="M11.23 9.93v.82c.976 0 1.77-.79 1.77-1.76 0-.971-.794-1.761-1.77-1.761h-.65l.4-.399-.583-.58L9 7.64l1.397 1.389.584-.58-.401-.4h.65c.52 0 .945.422.945.94 0 .519-.424.94-.945.94z"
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
            fill="currentColor"
            fillRule="evenodd"
            d="M3.983 14.313c.234.236.516.354.847.354.33 0 .614-.117.85-.35.235-.234.353-.516.353-.847 0-.33-.116-.614-.35-.85a1.147 1.147 0 00-.846-.353c-.331 0-.615.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zm6.733 0c.234.236.516.354.847.354.331 0 .614-.117.85-.35.236-.234.354-.516.354-.847 0-.33-.117-.614-.35-.85a1.147 1.147 0 00-.847-.353c-.33 0-.614.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zM1.534 2.333h.8l2.467 5.4L3.733 9.7c-.189.344-.174.683.045 1.017.218.333.537.5.955.5h7.534a.487.487 0 00.5-.498.488.488 0 00-.144-.358.482.482 0 00-.356-.144H4.583l.934-1.734h5.05c.232 0 .445-.064.64-.191.195-.128.354-.298.476-.509L14 3.45a.459.459 0 00-.008-.483.469.469 0 00-.43-.234.481.481 0 00-.429.25L10.6 7.4H5.8L3.1 1.617a.456.456 0 00-.18-.21.504.504 0 00-.27-.074H1.533a.488.488 0 00-.5.497c0 .143.048.262.144.359a.482.482 0 00.356.144zM5.5 4.01v-.026a.603.603 0 000 .026z"
            clipRule="evenodd"
          ></path>
          <path fill="currentColor" d="M10 4H6h4z"></path>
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

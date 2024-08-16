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
import { getInvoiceStatus } from "@/utils";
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
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  PartyOpeningBalanceDialogContent,
  PartyOpeningBalanceForm,
} from "./party-opening-balance";
import { getPartyStatus } from "../utils";
import { BALANCE_CLASSNAME_MAPPINGS } from "../constants";
import { useBusinessStore } from "@/stores/business";

const ALL_TRANSACTIONS = "all_transactions";

function PartiesRelatedTransactions() {
  const router = useRouter();
  const partyId = router.query.id;
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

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

  return (
    <div className="pt-7">
      <div className="space-y-6">
        <div className="flex gap-3">
          <HeadingLg>Transactions ({totalTransactionsCount})</HeadingLg>
          <div className="flex-grow" />
          <ExpandableSearch value={query} onChange={setQuery} />
          {isPersonalFinance ? null : (
            <Fragment>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button iconStart={UnfoldIcon} size="2" intent="outline">
                    Sort
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent>
                  <DropdownMenuLabel>Sort By</DropdownMenuLabel>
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
              <AddTransactionDropdownMenu />
            </Fragment>
          )}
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

function PartyTransactionRow({ transaction, paymentAccounts }) {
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
    images,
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
            <ImageGridWithPreviews
              images={images.map((image) => image.image)}
            />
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
          >
            <PaymentForm
              initialDisableField={true}
              paymentDetails={transaction}
              paymentMethods={paymentAccounts}
              closeDialog={() => setOpen(false)}
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            />
          </PaymentDialogContent>
        </Dialog>
      )}
    </Fragment>
  );
}

function AddTransactionDropdownMenu() {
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
}) {
  const { data: paymentAccounts } = usePaymentAccounts();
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
        type={type}
      >
        <PaymentForm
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

function AddTransaction() {
  return (
    <Fragment>
      <Button iconStart={PaymentInIcon} size="2">
        Payment In
      </Button>
      <Button iconStart={PaymentOutIcon} size="2" intent="secondary">
        Payment Out
      </Button>
    </Fragment>
  );
}

function PaymentInIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2"
        d="M11.667 13H13v.666H3.334A.335.335 0 013 13.332V8.333h8.666c-.354 0-.692.14-.942.39l.694.695-.694-.694c-.25.25-.39.589-.39.943v2A1.333 1.333 0 0011.666 13z"
      ></path>
      <mask id="path-2-inside-1_13083_7186" fill="#fff">
        <path d="M12 10h2v1.333h-2V10zM3 6.667h9.667V5a.333.333 0 00-.334-.333h-2.315L8.625 5.78a1 1 0 01-1.249 0L5.982 4.668H3a1 1 0 000 2z"></path>
      </mask>
      <path
        fill="#3AB98D"
        d="M12 10h2v1.333h-2V10zM3 6.667h9.667V5a.333.333 0 00-.334-.333h-2.315L8.625 5.78a1 1 0 01-1.249 0L5.982 4.668H3a1 1 0 000 2z"
      ></path>
      <path
        fill="currentColor"
        d="M12 10V4.667H6.667V10H12zm2 0h5.333V4.667H14V10zm0 1.333v5.333h5.333v-5.333H14zm-2 0H6.667v5.333H12v-5.333zm.667-4.667V12H18V6.667h-5.333zm-2.649-2V-.667h-1.87L6.687.501l3.331 4.166zM8.625 5.782l3.33 4.166v-.001l-3.33-4.165zm-1.249 0L4.044 9.947l.009.007 3.323-4.171zM5.982 4.668L9.314.502 7.854-.667H5.981v5.333zM12 15.332h2V4.666h-2v10.667zM8.667 10v1.333h10.666V10H8.667zM14 6h-2v10.666h2V6zm3.333 5.333V10H6.667v1.333h10.666zM3 12h9.667V1.333H3V12zm15-5.333V5H7.333v1.667H18zM18 5A5.667 5.667 0 0016.34.993L8.798 8.535A5 5 0 017.333 5H18zM16.34.993a5.667 5.667 0 00-4.007-1.66V10a5 5 0 01-3.535-1.465L16.34.993zm-4.007-1.66h-2.315V10h2.315V-.667zM6.687.501L5.294 1.616l6.662 8.33 1.393-1.114L6.687.502zM5.295 1.615A4.333 4.333 0 017.996.667l.009 10.666a6.334 6.334 0 003.95-1.386l-6.66-8.332zM7.996.667c.982-.001 1.936.332 2.704.944L4.053 9.953a6.335 6.335 0 003.952 1.38L7.996.667zm2.712.95L9.314.502 2.65 8.831l1.394 1.115 6.664-8.329zM5.982-.667H3V10h2.982V-.667zM3-.667C1.32-.667-.29 0-1.478 1.188l7.542 7.543A4.333 4.333 0 013 10V-.667zm-4.478 1.855a6.333 6.333 0 00-1.855 4.479H7.333c0 1.149-.456 2.251-1.269 3.064l-7.542-7.543zm-1.855 4.479c0 1.68.667 3.29 1.855 4.478l7.542-7.543a4.333 4.333 0 011.27 3.065H-3.334zm1.855 4.478A6.333 6.333 0 003 12V1.333c1.15 0 2.251.457 3.064 1.27l-7.542 7.542z"
        mask="url(#path-2-inside-1_13083_7186)"
      ></path>
      <mask id="path-4-inside-2_13083_7186" fill="#fff">
        <path d="M7.792 5.26a.335.335 0 00.417 0l1.666-1.333a.333.333 0 10-.416-.52l-1.125.9v-2.64a.333.333 0 10-.667 0v2.64l-1.125-.9a.334.334 0 10-.417.52l1.667 1.334z"></path>
      </mask>
      <path
        fill="currentColor"
        d="M7.792 5.26a.335.335 0 00.417 0l1.666-1.333a.333.333 0 10-.416-.52l-1.125.9v-2.64a.333.333 0 10-.667 0v2.64l-1.125-.9a.334.334 0 10-.417.52l1.667 1.334z"
      ></path>
      <path
        fill="currentColor"
        d="M7.792 5.26L4.46 9.427l.005.004.006.004 3.32-4.173zm.417 0l3.32 4.174.005-.004.006-.005L8.21 5.26zm1.666-1.333l3.332 4.165-3.332-4.165zm-.416-.52L6.126-.759 9.46 3.407zm-1.125.9H3v11.1l8.666-6.936-3.332-4.164zM8 1.333V-4v5.333zm-.333 2.974L4.334 8.47 13 15.406v-11.1H7.667zm-1.125-.9L9.874-.759h-.001L6.542 3.405zm-.417.52L9.456-.237l-3.33 4.166zM4.472 9.434A5.668 5.668 0 008 10.667V0c1.13 0 2.227.383 3.112 1.087l-6.64 8.347zM8 10.667a5.668 5.668 0 003.529-1.233l-6.64-8.347A4.999 4.999 0 018 0v10.667zm3.54-1.242l1.667-1.333-6.663-8.33-1.667 1.334 6.663 8.33zm1.668-1.334a5.667 5.667 0 002.091-3.8L4.697 3.116A5 5 0 016.543-.237l6.665 8.328zm2.091-3.8A5.667 5.667 0 0014.091.127L5.763 6.791a5 5 0 01-1.066-3.676L15.3 4.292zM14.091.127a5.666 5.666 0 00-3.8-2.091L9.117 8.636a5 5 0 01-3.353-1.845L14.091.126zm-3.8-2.091A5.667 5.667 0 006.127-.758l6.665 8.329a5 5 0 01-3.675 1.065l1.176-10.601zM6.127-.758l-1.125.9 6.665 8.329 1.125-.9L6.126-.758zm7.54 5.065v-2.64H3v2.64h10.667zm0-2.64a5.667 5.667 0 00-1.659-4.007L4.465 5.202A5 5 0 013 1.667h10.667zM12.008-2.34A5.667 5.667 0 008-4V6.667a5 5 0 01-3.535-1.465l7.542-7.542zM8-4a5.667 5.667 0 00-4.007 1.66l7.543 7.542A5 5 0 018 6.667V-4zM3.993-2.34a5.667 5.667 0 00-1.66 4.007H13a5 5 0 01-1.464 3.535L3.993-2.34zm-1.66 4.007v2.64H13v-2.64H2.334zM11 .143l-1.125-.9L3.21 7.57l1.125.9L11 .143zM9.873-.76a5.667 5.667 0 00-4.166-1.206l1.18 10.601A5 5 0 013.21 7.572l6.662-8.33zM5.707-1.965a5.667 5.667 0 00-3.8 2.093l8.331 6.662a5 5 0 01-3.352 1.846L5.706-1.965zM1.907.128A5.667 5.667 0 00.702 4.294l10.602-1.18a5 5 0 01-1.065 3.676L1.908.128zM.702 4.294a5.667 5.667 0 002.093 3.799l6.662-8.33a5 5 0 011.847 3.351L.7 4.294zm2.093 3.799l1.667 1.333 6.662-8.33L9.456-.239l-6.662 8.33z"
        mask="url(#path-4-inside-2_13083_7186)"
      ></path>
    </svg>
  );
}

function PaymentOutIcon() {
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
        d="M13.667 7.333H3a1.65 1.65 0 01-1-.342v6.342a1.335 1.335 0 001.333 1.333h10.334a.333.333 0 00.333-.333V12h-2.333a.333.333 0 01-.334-.334v-2a.333.333 0 01.334-.333H14V7.667a.333.333 0 00-.333-.334z"
      ></path>
      <path
        fill="currentColor"
        d="M12 10h2v1.333h-2V10zM3 6.667h9.667V5a.333.333 0 00-.334-.333H9V5a1 1 0 01-2 0v-.333H3a1 1 0 000 2z"
      ></path>
      <path
        fill="currentColor"
        d="M6.542 3.26l1.125-.9V5a.333.333 0 10.667 0V2.36l1.125.9a.333.333 0 10.416-.52L8.21 1.405a.335.335 0 00-.417 0L6.125 2.739a.334.334 0 00.417.521z"
      ></path>
    </svg>
  );
}

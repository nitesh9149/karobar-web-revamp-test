import React, { useState } from "react";
import { BodyMd, BodySm, HeadingSm } from "../ui/typography";
import Link from "next/link";
import { PageActions, PageHeader } from "../ui/page";
import { SearchInput } from "../ui/input";
import { ReportNavigationSection } from "./report-navigation-section";
import { PageNotSelectedState } from "./page-not-selected-state";
import { Button } from "../ui/button";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function filterCards(
  searchValue,
  activeButton,
  isPersonalFinance,
  isPermissionViewBusinessStatusReports,
  isPermissionViewIncomeExpenseReports,
  isPermissionViewItemReports,
  isPermissionViewPartyReports,
  isPermissionViewTransactionReports,
) {
  const cards = getReportCards(
    isPersonalFinance,
    isPermissionViewBusinessStatusReports,
    isPermissionViewIncomeExpenseReports,
    isPermissionViewItemReports,
    isPermissionViewPartyReports,
    isPermissionViewTransactionReports,
  );
  const searchTerm = searchValue.toLowerCase().split(" ").join("");
  if (searchValue === "") {
    if (activeButton === "all") {
      return cards;
    } else {
      return cards.filter((card) => card.value === activeButton);
    }
  }
  return cards
    .filter((report) =>
      report?.cards?.some((card) =>
        card?.value?.toLowerCase()?.includes(searchTerm),
      ),
    )
    .map((report) => ({
      ...report,
      cards: report?.cards.filter((card) =>
        card?.value?.toLowerCase()?.includes(searchTerm),
      ),
    }));
}

export const ReportsSection = () => {
  const isPermissionViewBusinessStatusReports = useStaffPermissionCheck(
    "view_business_status_reports",
  );
  const isPermissionViewIncomeExpenseReports = useStaffPermissionCheck(
    "view_income_expense_reports",
  );
  const isPermissionViewItemReports =
    useStaffPermissionCheck("view_item_reports");

  const isPermissionViewPartyReports =
    useStaffPermissionCheck("view_party_reports");

  const isPermissionViewTransactionReports = useStaffPermissionCheck(
    "view_transaction_reports",
  );

  const buttonsList = [
    { label: "All Reports", value: "all" },
    !isPermissionViewTransactionReports
      ? null
      : { label: "Transactions", value: "transactions" },
    !isPermissionViewPartyReports
      ? null
      : { label: "Parties", value: "parties" },
    !isPermissionViewItemReports
      ? null
      : { label: "Inventory", value: "inventory" },
    !isPermissionViewIncomeExpenseReports
      ? null
      : { label: "Income Expense", value: "incomeExpense" },
    !isPermissionViewBusinessStatusReports
      ? null
      : { label: "Business Status", value: "businessStatus" },
  ];

  const [searchValue, setSearchValue] = useState("");
  const [activeButton, setActiveButton] = useState(buttonsList[0].value);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const filteredCards = filterCards(
    searchValue,
    activeButton,
    isPersonalFinance,
    isPermissionViewBusinessStatusReports,
    isPermissionViewIncomeExpenseReports,
    isPermissionViewItemReports,
    isPermissionViewPartyReports,
    isPermissionViewTransactionReports,
  );
  const handleNavigationClick = (value) => {
    setActiveButton(value);
  };
  const handleSearch = (value) => {
    setSearchValue(value);
    setActiveButton("all");
  };

  return (
    <>
      <section className="flex flex-col sm:flex-row gap-y-2 items-start sm:items-center pb-6">
        <PageHeader title="Browse Various Reports" />
        <PageActions>
          <SearchInput
            value={searchValue}
            onValueChange={handleSearch}
            size="slim"
            placeholder="Search reports..."
            className="w-full sm:max-w-[270px]"
          />
        </PageActions>
      </section>
      <section className="space-y-8 h-full">
        {!searchValue && !isPersonalFinance && (
          <ReportNavigationSection
            buttonsList={buttonsList}
            active={activeButton}
            onActiveChange={handleNavigationClick}
          />
        )}
        {filteredCards?.filter(Boolean)?.length > 0 ? (
          filteredCards?.filter(Boolean)?.map((item) => {
            return (
              <div key={item.title}>
                <HeadingSm className="text-default-secondary pb-4">
                  {item.title}
                </HeadingSm>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {item?.cards?.filter(Boolean)?.length > 0 &&
                    item?.cards?.filter(Boolean)?.map((card) => {
                      return (
                        <Link
                          key={card.value}
                          href={`/reports/${card.href}`}
                          className="group space-y-2 bg-background hover:bg-secondary p-4 rounded-5 border border-soft"
                        >
                          <div className="flex justify-between gap-2 items-center">
                            <BodyMd className="font-medium truncate">
                              {card.label}
                            </BodyMd>
                            <Button
                              intent="plain"
                              className="py-0 hidden group-hover:flex flex-shrink-0 gap-x-1"
                              iconEnd={ArrowRight}
                            >
                              View Report
                            </Button>{" "}
                          </div>
                          <BodySm>{card.description}</BodySm>
                        </Link>
                      );
                    })}
                </div>
              </div>
            );
          })
        ) : (
          <PageNotSelectedState
            title="No Report Found!"
            description="Please search different report name."
          />
        )}
      </section>
    </>
  );
};

const ArrowRight = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
    >
      <path
        d="M8.76699 4.66684H1.33366C1.14477 4.66684 0.986437 4.60295 0.858659 4.47517C0.730881 4.34739 0.666992 4.18906 0.666992 4.00017C0.666992 3.81128 0.730881 3.65295 0.858659 3.52517C0.986437 3.39739 1.14477 3.3335 1.33366 3.3335H8.76699L6.86699 1.4335C6.73366 1.30017 6.66977 1.14462 6.67533 0.966837C6.68088 0.789059 6.74477 0.633504 6.86699 0.500171C7.00033 0.366837 7.15866 0.297393 7.34199 0.291837C7.52533 0.286282 7.68366 0.350171 7.81699 0.483504L10.867 3.5335C10.9337 3.60017 10.9809 3.67239 11.0087 3.75017C11.0364 3.82795 11.0503 3.91128 11.0503 4.00017C11.0503 4.08906 11.0364 4.17239 11.0087 4.25017C10.9809 4.32795 10.9337 4.40017 10.867 4.46684L7.81699 7.51684C7.68366 7.65017 7.52533 7.71406 7.34199 7.7085C7.15866 7.70295 7.00033 7.6335 6.86699 7.50017C6.74477 7.36684 6.68088 7.21128 6.67533 7.0335C6.66977 6.85573 6.73366 6.70017 6.86699 6.56684L8.76699 4.66684Z"
        fill="#3AB98D"
      />
    </svg>
  );
};

const getReportCards = (
  isPersonalFinance,
  isPermissionViewBusinessStatusReports,
  isPermissionViewIncomeExpenseReports,
  isPermissionViewItemReports,
  isPermissionViewPartyReports,
  isPermissionViewTransactionReports,
) => [
  isPermissionViewTransactionReports && {
    title: "Transaction Report",
    value: "transactions",
    cards: [
      !isPersonalFinance
        ? {
            label: "Sales",
            value: "sales",
            href: "sales",
            description: "View your sales data on a given time",
          }
        : null,
      !isPersonalFinance && {
        label: "Purchase",
        value: "purchase",
        href: "purchase",
        description: "View your purchase data on a given time",
      },
      !isPersonalFinance && {
        label: "Sales Return",
        value: "salesReturn",
        href: "sales-return",
        description: "View your sales return data on a given time",
      },
      !isPersonalFinance && {
        label: "Purchase Return",
        value: "purchaseReturn",
        href: "purchase-return",
        description: "View your purchase return data on a given time",
      },
      isPersonalFinance
        ? null
        : {
            label: "Day Book",
            value: "dayBook",
            href: "day-book",
            description: "View all of your daily transactions",
          },
      {
        label: "All Transactions",
        value: "allTransactions",
        href: "all-transactions",
        description: "View all party transactions in a given time",
      },
      !isPersonalFinance && {
        label: "Profit And Loss",
        value: "profitAndLoss",
        href: "profit-and-loss",
        description: "View your profit & loss in a given time",
      },
    ],
  },
  isPermissionViewPartyReports && {
    title: "Party Report",
    value: "parties",
    cards: [
      {
        label: "Party Statement",
        value: "partyStatement",
        href: "party-statement",
        description: "Check the transactions of certain party",
      },
      {
        label: "All Party Report",
        value: "allPartyReport",
        href: "all-party",
        description: "Receivable/payable dues of every party",
      },
    ],
  },
  !isPersonalFinance &&
    isPermissionViewItemReports && {
      title: "Inventory Report",
      value: "inventory",
      cards: [
        {
          label: "Item Detail Report",
          value: "itemDetailReport",
          href: "item-detail",
          description: "Check stock, transaction of individual item.",
        },
        {
          label: "Item List Report",
          value: "itemRateListReport",
          href: "item-list",
          description:
            "Shows all the item rates like, sales, purchase, MRP price etc...",
        },
        {
          label: "Low Stock Summary Report",
          value: "lowStockSummaryReport",
          href: "low-stock-summary",
          description: "View all items which are getting low on quantity",
        },
        {
          label: "Stock Quantity Report",
          value: "stockQuantityReport",
          href: "stock-quantity",
          description: "View opening & closing quantity of each item",
        },
      ],
    },

  isPermissionViewIncomeExpenseReports && {
    title: "Income Expense Report",
    value: "incomeExpense",
    cards: [
      {
        label: "Expense Transaction",
        value: "expenseTransaction",
        href: "expense-transaction",
        description: "Check all the expense made by business in a given time",
      },
      {
        label: "Expense Category",
        value: "expenseCategory",
        href: "expense-category",
        description: "Check the categorized expense report in a given date",
      },
      {
        label: "Income Transaction",
        value: "incomeTransaction",
        href: "income-transaction",
        description: "Check all the income made by business in a given time",
      },
      {
        label: "Income Category",
        value: "incomeCategory",
        href: "income-category",
        description: "Check the categorized income report in a given date",
      },
    ],
  },
  isPermissionViewBusinessStatusReports && {
    title: "Business Status",
    value: "businessStatus",
    cards: [
      {
        label: "Cash In Hand Statement",
        value: "cashInHandStatement",
        href: "cash-in-hand-statement",
        description: "Check all transaction made with cash",
      },
      {
        label: "Bank Statement",
        value: "bankStatement",
        href: "bank-statement",
        description: "Check all the transaction made with bank",
      },
      !isPersonalFinance && {
        label: "Discount Report",
        value: "discountReport",
        href: "discount",
        description:
          "Check the total discounted amount made by each parties in purchase & sales.",
      },
      !isPersonalFinance && {
        label: "Tax Sales",
        value: "taxSales",
        href: "tax-sales",
        description: "Check report of all Tax applicable sales.",
      },
      !isPersonalFinance && {
        label: "Tax Purchase",
        value: "taxPurchase",
        href: "tax-purchase",
        description: "Check report of all Tax applicable purchase.",
      },
    ],
  },
];

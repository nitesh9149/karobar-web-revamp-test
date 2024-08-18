"use client";
import React, { useState } from "react";
import { BodyMd, BodySm, HeadingSm } from "../ui/typography";
import Link from "next/link";
import { PageActions, PageHeader } from "../ui/page";
import { SearchInput } from "../ui/input";
import { PageNotSelectedState } from "../page-not-selected-state";
import { ReportNavigationSection } from "./report-navigation-section";

function filterCards(reportCards, searchValue, activeButton) {
  const searchTerm = searchValue.toLowerCase().split(" ").join("");
  if (searchValue === "") {
    if (activeButton === "all") {
      return reportCards;
    } else {
      return reportCards.filter((card) => card.value === activeButton);
    }
  }
  return reportCards
    .filter((report) =>
      report?.cards?.some((card) =>
        card.value.toLowerCase().includes(searchTerm)
      )
    )
    .map((report) => ({
      ...report,
      cards: report?.cards.filter((card) =>
        card.value.toLowerCase().includes(searchTerm)
      ),
    }));
}

export const ReportsSection = () => {
  const [searchValue, setSearchValue] = useState("");
  const [activeButton, setActiveButton] = useState(buttonsList[0].value);
  const filteredCards = filterCards(reportCards, searchValue, activeButton);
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
        {!searchValue && (
          <ReportNavigationSection
            buttonsList={buttonsList}
            active={activeButton}
            onActiveChange={handleNavigationClick}
          />
        )}
        {filteredCards?.length > 0 ? (
          filteredCards.map((item) => {
            return (
              <div key={item.title}>
                <HeadingSm className="text-default-secondary pb-4">
                  {item.title}
                </HeadingSm>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {item?.cards?.length > 0 &&
                    item.cards.map((card) => {
                      return (
                        <Link
                          key={card.value}
                          href={`/reports/${card.href}`}
                          className="group space-y-2 bg-background hover:bg-secondary p-4 rounded-5 border border-soft"
                        >
                          <div className="flex justify-between gap-2 items-center">
                            <BodyMd className="font-medium">
                              {card.label}
                            </BodyMd>
                            {/* need to discuss */}
                            {/* <Button
                              intent="plain"
                              className="py-0 opacity-0 group-hover:opacity-100 hidden md:block"
                              iconEnd={ChevronRight}
                            >
                              View Report
                            </Button> */}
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

const buttonsList = [
  { label: "All Reports", value: "all" },
  { label: "Transactions", value: "transactions" },
  { label: "Parties", value: "parties" },
  { label: "Inventory", value: "inventory" },
  { label: "Income Expense Reports", value: "incomeExpense" },
  { label: "Business Status", value: "businessStatus" },
];

const reportCards = [
  {
    title: "Transaction Report",
    value: "transactions",
    cards: [
      {
        label: "Sales",
        value: "sales",
        href: "/sales-report",
        description: "Sales trends, top products & customers",
      },
      {
        label: "Purchase",
        value: "purchase",
        href: "/purchase-report",
        description: "Purchase trends, top products & customers",
      },
      {
        label: "Sales Return",
        value: "salesReturn",
        href: "/sales-return-report",
        description: "View all sales return record",
      },
      {
        label: "Purchase Return",
        value: "purchaseReturn",
        href: "/purchase-return-report",
        description: "View all purchase return record",
      },
      {
        label: "Day Book",
        value: "dayBook",
        href: "/day-book-report",
        description: "View all of your daily transactions",
      },
      {
        label: "All Transactions",
        value: "allTransactions",
        href: "/all-transactions",
        description: "View all party transactions in a given time",
      },
    ],
  },
  {
    title: "Party Report",
    value: "parties",
    cards: [
      {
        label: "Party Statement",
        value: "partyStatement",
        href: "/party-statement",
        description: "Check the transactions of certain party",
      },
      {
        label: "All Party Report",
        value: "allPartyReport",
        href: "/all-party-report",
        description: "Receivable/payable dues of every party",
      },
    ],
  },
  {
    title: "Inventory Report",
    value: "inventory",
    cards: [
      {
        label: "Stock Summary Report",
        value: "stockSummaryReport",
        href: "/stock-summary-report",
        description: "Check stock quantity and value of each item",
      },
      {
        label: "Item Detail Report",
        value: "itemDetailReport",
        href: "/item-detail-report",
        description: "Check stock, transaction of individual item.",
      },
      {
        label: "Item Rate List Report",
        value: "itemRateListReport",
        href: "/item-report",
        description:
          "Shows all the item rates like, sales, purchase, MRP price etc...",
      },
      {
        label: "Low Stock Summary Report",
        value: "lowStockSummaryReport",
        href: "/low-stock-summary",
        description: "Shows all quantity of items whose quantity is low",
      },
      {
        label: "Stock Quantity Report",
        value: "stockQuantityReport",
        href: "/stock-quantity-report",
        description: "Shows opening and closing quantity for each",
      },
    ],
  },

  {
    title: "Income Expense Report",
    value: "incomeExpense",
    cards: [
      {
        label: "Expense Transaction",
        value: "expenseTransaction",
        href: "/expense-transaction",
        description: "Check all the expense made by business in a given time",
      },
      {
        label: "Expense Category",
        value: "expenseCategory",
        href: "/expense-category",
        description: "Check the categorized expense report in a given date",
      },
      {
        label: "Income Transaction",
        value: "incomeTransaction",
        href: "/income-transaction",
        description: "Check all the income made by business in a given time",
      },
      {
        label: "Income Category",
        value: "incomeCategory",
        href: "/income-category",
        description: "Check the categorized income report in a given date",
      },
    ],
  },
  {
    title: "Business Status",
    value: "businessStatus",
    cards: [
      {
        label: "Cash In Hand Statement",
        value: "cashInHandStatement",
        href: "/cash-in-hand-statement",
        description: "Check all transaction made with cash",
      },
      {
        label: "Bank Statement",
        value: "bankStatement",
        href: "/bank-statement",
        description: "Check all the transaction made with bank",
      },
      {
        label: "Discount Report",
        value: "discountReport",
        href: "/discount-report",
        description: "Check the total discounted amount made by each ",
      },
      {
        label: "VAT Sales",
        value: "vatSales",
        href: "/vat-sales",
        description: "Check report of all Tax applicable sales.",
      },
      {
        label: "VAT Purchase",
        value: "vatPurchase",
        href: "/vat-purchase",
        description: "Check report of all Tax applicable purchase.",
      },
    ],
  },
];

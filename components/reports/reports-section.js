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
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

export const ReportsSection = () => {
  const { t } = useTranslation();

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

  const country = useUserCountry();

  // Since it is already defined within a React component, we can translate
  // key to actual content right away. It will reduce the no of places where we need to
  // call t(key) for buttonsList
  const buttonsList = [
    { label: t("allReports"), value: "all" },
    !isPermissionViewTransactionReports
      ? null
      : { label: t("transactions"), value: "transactions" },
    !isPermissionViewPartyReports
      ? null
      : {
          label: t("parties"),
          value: country?.code === "ph" ? "contacts" : "parties",
        },
    !isPermissionViewItemReports
      ? null
      : { label: t("inventory"), value: "inventory" },
    !isPermissionViewIncomeExpenseReports
      ? null
      : { label: t("incomeExpense"), value: "incomeExpense" },
    !isPermissionViewBusinessStatusReports
      ? null
      : { label: t("businessStatus"), value: "businessStatus" },
  ];

  const [searchValue, setSearchValue] = useState("");
  const [activeButton, setActiveButton] = useState(buttonsList[0].value);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const role = useBusinessStore((state) => state.role);

  const isAdmin = role === "admin";

  const filteredCards = filterCards(
    searchValue,
    country,
    activeButton,
    isPersonalFinance,
    isPermissionViewBusinessStatusReports,
    isPermissionViewIncomeExpenseReports,
    isPermissionViewItemReports,
    isPermissionViewPartyReports,
    isPermissionViewTransactionReports,
    isAdmin,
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
      <section className="flex flex-col items-start pb-6 sm:flex-row gap-y-2 sm:items-center">
        <PageHeader title="browseVariousReports" />
        <PageActions>
          <SearchInput
            value={searchValue}
            onValueChange={handleSearch}
            size="slim"
            placeholder={`${t("searchReports")}...`}
            className="w-full sm:max-w-[270px]"
          />
        </PageActions>
      </section>
      <section className="h-full space-y-8">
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
                <HeadingSm className="pb-4 text-default-secondary">
                  {t(item.title)}
                </HeadingSm>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {item?.cards?.filter(Boolean)?.length > 0 &&
                    item?.cards?.filter(Boolean)?.map((card) => {
                      return (
                        <Link
                          key={card.value}
                          href={`/reports/${card.href}`}
                          className="p-4 space-y-2 border group bg-background hover:bg-secondary rounded-5 border-soft"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <BodyMd className="font-medium truncate">
                              {t(card.label)}
                            </BodyMd>
                            <Button
                              intent="plain"
                              iconEnd={ArrowRight}
                              className="flex-shrink-0 hidden py-0 group-hover:flex gap-x-1"
                            >
                              {t("viewReport")}
                            </Button>{" "}
                          </div>
                          <BodySm>{t(card.description)}</BodySm>
                        </Link>
                      );
                    })}
                </div>
              </div>
            );
          })
        ) : (
          <PageNotSelectedState
            title="noReportFound"
            description="trySearchDiffReportName"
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

// getReportCards is a normal function where we can't access react hooks.
// Not being available to access hooks within this function make's it difficult
// to translate the content right away. Here we are taking a different approach, We
// will define the translation key in place of actual content and wherever the actual content is being
// used, we will use useTranslation "t" function to translate the key to appropriate content
const getReportCards = (
  country,
  isPersonalFinance,
  isPermissionViewBusinessStatusReports,
  isPermissionViewIncomeExpenseReports,
  isPermissionViewItemReports,
  isPermissionViewPartyReports,
  isPermissionViewTransactionReports,
  isAdmin,
) => [
  isPermissionViewTransactionReports && {
    title: "transactionReport",
    value: "transactions",
    cards: [
      !isPersonalFinance
        ? {
            label: "sales",
            value: "sales",
            href: "sales",
            description: "viewYourSalesData",
          }
        : null,
      !isPersonalFinance && {
        label: "purchase",
        value: "purchase",
        href: "purchase",
        description: "viewYourPurchaseData",
      },
      !isPersonalFinance && {
        label: "salesReturn",
        value: "salesReturn",
        href: "sales-return",
        description: "viewYourSalesReturnData",
      },
      !isPersonalFinance && {
        label: "purchaseReturn",
        value: "purchaseReturn",
        href: "purchase-return",
        description: "viewYourPurchaseReturnData",
      },
      isPersonalFinance
        ? null
        : {
            label: "dayBook",
            value: "dayBook",
            href: "day-book",
            description: "viewAllDailyTransactions",
          },
      {
        label: "allTransactions",
        value: "allTransactions",
        href: "all-transactions",
        description: "viewAllPartyTransactions",
      },
      !isPersonalFinance && {
        label: "profileAndLoss",
        value: "profitAndLoss",
        href: "profit-and-loss",
        description: "viewProfitAndLoss",
      },
    ],
  },
  isPermissionViewPartyReports && {
    title: "partyReport",
    value: country?.code === "ph" ? "contacts" : "parties",
    cards: [
      {
        label: "partyStatement",
        value: country?.code === "ph" ? "contactStatement" : "partyStatement",
        href: "party-statement",
        description: "checkTransactionsOfParty",
      },
      {
        label: "allPartyReport",
        value: country?.code === "ph" ? "allContactReport" : "allPartyReport",
        href: "all-party",
        description: "recievablePayableDuesOfParty",
      },
    ],
  },
  !isPersonalFinance &&
    isPermissionViewItemReports && {
      title: "inventoryReport",
      value: "inventory",
      cards: [
        {
          label: "itemDetailsReport",
          value: "itemDetailReport",
          href: "item-detail",
          description: "checkStockIndividualItem",
        },
        {
          label: "itemListReport",
          value: "itemListReport",
          href: "item-list",
          description: "showAllTheItemRatesLike",
        },
        {
          label: "lowStockSummaryReport",
          value: "lowStockSummaryReport",
          href: "low-stock-summary",
          description: "viewItemsLowOnQuantity",
        },

        {
          label: "stockQuantityReport",
          value: "stockQuantityReport",
          href: "stock-quantity",
          description: "viewOpenCloseQuantityOfEachItem",
        },
      ],
    },

  isPermissionViewIncomeExpenseReports && {
    title: "incomeExpenseReport",
    value: "incomeExpense",
    cards: [
      {
        label: "incomeExpenseReport",
        value: "expenseTransaction",
        href: "income-expense-transaction",
        description: "checkIncomeExpenseReport",
      },
      {
        label: "expenseCategory",
        value: "expenseCategory",
        href: "expense-category",
        description: "checkCategorizedExpenseReport",
      },
      // {
      //   label: "incomeTransaction",
      //   value: "incomeTransaction",
      //   href: "income-transaction",
      //   description: "checkIncomeMadeByBusiness",
      // },
      {
        label: "incomeCategory",
        value: "incomeCategory",
        href: "income-category",
        description: "checkCategorizedIncomeReport",
      },
    ],
  },
  isPermissionViewBusinessStatusReports && {
    title: "businessStatus",
    value: "businessStatus",
    cards: [
      isAdmin &&
        !isPersonalFinance && {
          label: "staffReport",
          value: "staffReport",
          href: "staff-report",
          description: "staffReportDescription",
        },
      {
        label: "cashInHandStatement",
        value: "cashInHandStatement",
        href: "cash-in-hand-statement",
        description: "checkAllTransactionMadeWithCash",
      },
      {
        label: "bankStatement",
        value: "bankStatement",
        href: "bank-statement",
        description: "checkAllTransactionMadeWithBank",
      },
      !isPersonalFinance && {
        label: "discountReport",
        value: "discountReport",
        href: "discount",
        description: "checkDiscountMadeByPartiesInPurchaseSales",
      },
      !isPersonalFinance && {
        label: "taxSales",
        value: "taxSales",
        href: "tax-sales",
        description: "checkReportAllTaxApplicableSales",
      },
      !isPersonalFinance && {
        label: "taxPurchaseExpense",
        value: "taxPurchaseExpense",
        href: "tax-purchase-expense",
        description: "checkReportAllTaxApplicablePurchaseAndExpense",
      },
    ],
  },
];

function filterCards(
  searchValue,
  country,
  activeButton,
  isPersonalFinance,
  isPermissionViewBusinessStatusReports,
  isPermissionViewIncomeExpenseReports,
  isPermissionViewItemReports,
  isPermissionViewPartyReports,
  isPermissionViewTransactionReports,
  isAdmin,
) {
  const cards = getReportCards(
    country,
    isPersonalFinance,
    isPermissionViewBusinessStatusReports,
    isPermissionViewIncomeExpenseReports,
    isPermissionViewItemReports,
    isPermissionViewPartyReports,
    isPermissionViewTransactionReports,
    isAdmin,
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

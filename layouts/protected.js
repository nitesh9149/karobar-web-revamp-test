import { Fragment, useEffect, useState } from "react";
import { RedirectLoader } from "@/components/redirect-loader";
import { useRouter } from "next/router";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useInvitationDetail } from "@/features/staffs/queries-mutations";
import { useTranslation } from "@/lib/next-i18next";
import { isCurrentBusinessArchived } from "@/utils";
import { region } from "@/config/region";
import useFeatureWiseAppVersionChecker from "@/hooks/use-feature-wise-app-version-checker";
import {
  useRemoteFeatureEnabled,
  useRemoteFeatureFlags,
} from "@/hooks/use-remote-feature-flag";

const routePermissionMapping = {
  "/sale-insights": "view_homepage_stats",
  "/purchase-insights": "view_homepage_stats",
  "/expense-insights": "view_homepage_stats",

  "/manage-staffs": "view_staff",

  "/parties": ["view_supplier", "view_customer"],
  "/parties/[id]": ["view_supplier", "view_customer"],

  "/inventory": "view_item",
  "/inventory/item-detail/[id]": "view_item",
  "/quick-pos": "view_item",

  "/inventory/add": "create_item",
  "/inventory/[id]/edit": "edit_item",

  "/purchase": "view_purchase",
  "/purchase-return": "view_purchase",
  "/payment-out": "view_purchase",

  "/purchase/create": "create_purchase",
  "/purchase-return/create": "create_purchase",

  "/purchase/[id]/": "edit_purchase",
  "/purchase-return/[id]/": "edit_purchase",

  "/purchase-order": "view_purchase",
  "/purchase-order/create": "create_purchase",
  "/purchase-order/convert-to-purchase/[id]": "create_purchase",
  "/purchase-order/[id]": "edit_purchase",

  "/payment-in": "view_sale",
  "/sales-return": "view_sale",
  "/sales-invoices": "view_sale",
  "/quotations": "view_sale",
  "/delivery-note": "view_sale",
  "/sales-order": "view_sale",

  "/sales-invoices/create": "create_sale",
  "/sales-return/create": "create_sale",
  "/quotations/create": "create_sale",
  "/delivery-note/create": "create_sale",
  "/sales-order/create": "create_sale",
  "/quotations/convert-to-sale/[id]": "create_sale",
  "/quotations/convert-to-sales-order/[id]": "create_sale",
  "/delivery-note/convert-to-sale/[id]": "create_sale",
  "/sales-order/convert-to-sale/[id]": "create_sale",
  "/quick-pos": "create_sale",

  "/sales-invoices/[id]": "edit_sale",
  "/sales-return/[id]": "edit_sale",
  "/quotations/[id]": "edit_sale",
  "/delivery-note/[id]": "edit_sale",
  "/sales-order/[id]": "edit_sale",

  "/settings/feature-settings/invoice-print": "edit_invoice_settings",

  "/settings/feature-settings/inventory/categories": "view_item_category",
  "/settings/feature-settings/inventory": "edit_item_settings",
  "/settings/feature-settings/inventory/units": "edit_item_settings",

  "/settings/feature-settings/parties": "edit_party_settings",
  "/settings/feature-settings/parties/categories": "edit_party_settings",

  "/import-data/parties": "import_bulk",
  "/import-data/items": "import_bulk",

  "/business-tools/greeting-cards": "use_greeting_cards",
  "/business-tools/greeting-cards/[slug]": "use_greeting_cards",
  "/business-tools/business-cards": "use_business_cards",
  "/business-tools/bill-gallery": [
    "view_sale",
    "view_purchase",
    "view_income_expense",
    "view_account",
  ],

  "/manage-account": "view_account",
  "/manage-account/[id]": "view_account",

  "/income": "view_income_expense",
  "/expense": "view_income_expense",
  "/expense/create": "create_income_expense",
  "/expense/[id]": "edit_income_expense",

  "/settings/feature-settings/transactions/manage-income-categories":
    "view_income_expense",
  "/settings/feature-settings/transactions/manage-expense-categories":
    "view_income_expense",

  "/reports/party-statement": "view_party_reports",
  "/reports/all-party": "view_party_reports",

  "/reports": [
    "view_business_status_reports",
    "view_income_expense_reports",
    "view_item_reports",
    "view_party_reports",
    "view_transaction_reports",
  ],

  "/reports/expense-transaction": "view_income_expense_reports",
  "/reports/income-transaction": "view_income_expense_reports",
  "/reports/income-category": "view_income_expense_reports",
  "/reports/expense-category": "view_income_expense_reports",

  "/reports/item-detail": "view_item_reports",
  "/reports/item-list": "view_item_reports",
  "/reports/low-stock-summary": "view_item_reports",
  "/reports/stock-quantity": "view_item_reports",

  "/reports/sales": "view_transaction_reports",
  "/reports/purchase": "view_transaction_reports",
  "/reports/sales-return": "view_transaction_reports",
  "/reports/purchase-return": "view_transaction_reports",
  "/reports/day-book": "view_transaction_reports",
  "/reports/all-transactions": "view_transaction_reports",
  "/reports/profit-and-loss": "view_transaction_reports",

  "/reports/cash-in-hand-statement": "view_business_status_reports",
  "/reports/bank-statement": "view_business_status_reports",
  "/reports/discount": "view_business_status_reports",
  "/reports/tax-sales": "view_business_status_reports",
  "/reports/tax-purchase": "view_business_status_reports",

  "/settings/feature-settings/transactions": "edit_transaction_settings",
  "/settings/feature-settings/transactions/prefix/sale":
    "edit_transaction_settings",
  "/settings/feature-settings/transactions/prefix/sale-return":
    "edit_transaction_settings",
  "/settings/feature-settings/transactions/prefix/payment-in":
    "edit_transaction_settings",
  "/settings/feature-settings/transactions/prefix/estimate":
    "edit_transaction_settings",
  "/settings/feature-settings/transactions/prefix/delivery-note":
    "edit_transaction_settings",

  "/business-tools/barcode-generator": "view_item",
};

const personalFinanceRestrictedRoutes = [
  "/inventory",
  "/inventory/add",
  "/inventory/item-detail/[id]",
  "/inventory/[id]/edit",

  "/expense/create",
  "/expense/[id]",

  "/sales-invoices",
  "/sales-invoices/create",
  "/sales-invoices/[id]",

  "/payment-in",

  "/quotations",
  "/quotations/create",
  "/quotations/[id]",

  "/delivery-note",
  "/delivery-note/create",
  "/delivery-note/[id]",
  "/delivery-note/convert-to-sale/[id]",

  "/sales-order",
  "/sales-order/create",
  "/sales-order/[id]",
  "/sales-order/convert-to-sale/[id]",
  "/quotations/convert-to-sales-order/[id]",

  "/sales-return",
  "/sales-return/create",
  "/sales-return/[id]",

  "/purchase",
  "/purchase/create",
  "/purchase/[id]",
  "/purchase-order",
  "/purchase-order/create",
  "/purchase-order/[id]",
  "/purchase-order/convert-to-purchase/[id]",
  "/payment-out",
  "/purchase-return",
  "/purchase-return/create",
  "/purchase-return/[id]",

  "/manage-staffs",

  "/reports/sales",
  "/reports/purchase",
  "/reports/sales-return",
  "/reports/purchase-return",
  "/reports/profit-and-loss",
  "/reports/item-detail",
  "/reports/item-detail",
  "/reports/item-list",
  "/reports/low-stock-summary",
  "/reports/stock-quantity",
  "/reports/discount",
  "/reports/tax-sales",
  "/reports/tax-purchase",
  "/reports/day-book",
  "/reports/staff-report",
  "/import-data/parties",
  "/import-data/items",

  "/recycle-bin",

  "/settings/feature-settings/inventory",
  "/settings/feature-settings/invoice-print",
  "/settings/business/close-fiscal-year",
  "/settings/business/archive-business",
  "/quick-pos",
  "/settings/feature-settings/transactions/reset-serial-number",
  "/business-tools/barcode-generator",
];

const archivedBusinessRestrictedRoutes = [
  "/manage-staffs",
  "/inventory/add",
  "/inventory/[id]/edit",

  "/expense/create",
  "/expense/[id]",

  "/purchase/create",
  "/purchase-return/create",
  "/purchase/[id]/",
  "/purchase-return/[id]/",
  "/sales-invoices/create",
  "/sales-return/create",
  "/quotations/create",
  "/quotations/convert-to-sale/[id]",
  "/delivery-note/create",
  "/delivery-note/convert-to-sale/[id]",
  "/sales-order/create",
  "/sales-order/convert-to-sale/[id]",
  "/quotations/convert-to-sales-order/[id]",
  "/purchase-order/create",
  "/purchase-order/convert-to-purchase/[id]",
  "/sales-invoices/[id]",
  "/sales-return/[id]",
  "/quotations/[id]",
  "/delivery-note/[id]",
  "/sales-order/[id]",
  "/purchase-order/[id]",
  "/preview-invoice/[type]",

  "/settings/business-profile",
  "/settings/business/delete",
  "/settings/business/close-fiscal-year",
  "/settings/business/archive-business",
  "/settings/feature-settings/parties",
  "/settings/feature-settings/parties/categories",
  "/settings/feature-settings/inventory",
  "/settings/feature-settings/inventory/categories",
  "/settings/feature-settings/inventory/units",
  "/settings/feature-settings/transactions",
  "/settings/feature-settings/transactions/manage-income-categories",
  "/settings/feature-settings/transactions/manage-expense-categories",
  "/settings/feature-settings/transactions/prefix/sale",
  "/settings/feature-settings/transactions/prefix/sale-return",
  "/settings/feature-settings/transactions/prefix/payment-in",
  "/settings/feature-settings/transactions/prefix/estimate",
  "/settings/feature-settings/transactions/prefix/delivery-note",
  "/settings/feature-settings/invoice-print",
  "/settings/feature-settings/invoice-print/default-styles",
  "/settings/taxes",

  "/import-data/parties",
  "/import-data/items",

  "/business-tools/greeting-cards",
  "/business-tools/greeting-cards/[slug]",
  "/business-tools/business-cards",
  "/business-tools/notebook/create",

  "/quick-pos",
];

// It'll store a list of route from where we can delete business
const accountDeleteRoutes = ["/settings/business/delete"];

// party-wise expense pages; regions without the feature use the legacy dialog
const partyWiseExpenseRoutes = ["/expense/create", "/expense/[id]"];

const referAndEarnOrWinRoutes = ["/refer-and-win"];

// Turning the delivery note transaction setting off only stops new notes being
// raised (and hides its prefix page). Existing ones stay fully usable: they can
// still be opened, edited, converted into a sale (that route patches the note
// itself) and deleted.
const deliveryNoteRestrictedRoutes = [
  "/delivery-note/create",
  "/settings/feature-settings/transactions/prefix/delivery-note",
];

// Same for the sales/purchase order setting: turning it off only stops new
// orders being raised (directly or by converting a quotation) and hides their
// prefix pages. Existing orders can still be opened, edited, converted and
// deleted.
const salesPurchaseOrderRestrictedRoutes = [
  "/sales-order/create",
  "/purchase-order/create",
  "/quotations/convert-to-sales-order/[id]",
  "/settings/feature-settings/transactions/prefix/sales-order",
  "/settings/feature-settings/transactions/prefix/purchase-order",
];

// tax rates only exist for item-wise tax, gated by the item_wise_tax remote flag
const itemWiseTaxRestrictedRoutes = ["/settings/taxes"];

const referralTypeRestrictedRoutes = {
  refer_and_earn: ["/refer-and-win"],
};

function ProtectedLayout({ children }) {
  const router = useRouter();
  const { ready } = useTranslation();
  const asPathWithoutQuery = router.asPath?.split("?")[0];

  const { updateRequiredForFeatures } = useFeatureWiseAppVersionChecker({
    features: ["bill_gallery", "notebook"],
  });

  const updateRequiredForBillGallery = updateRequiredForFeatures.billGallery;
  const updateRequiredForNotebook = updateRequiredForFeatures.notebook;

  // Country-wise feature flags from the Firebase remote config. They read
  // `false` until the config has loaded, so the page is held on the loader
  // below meanwhile, and the flags count as on for routing purposes so nothing
  // is redirected away before the real values arrive.
  const { loading: isRemoteConfigLoading } = useRemoteFeatureFlags();

  const isBillGalleryRemoteEnabled =
    useRemoteFeatureEnabled("bill_gallery") || isRemoteConfigLoading;
  const isNotebookRemoteEnabled =
    useRemoteFeatureEnabled("notebook") || isRemoteConfigLoading;
  const isDeliveryNoteRemoteEnabled =
    useRemoteFeatureEnabled("delivery_note") || isRemoteConfigLoading;
  const isSalesPurchaseOrderRemoteEnabled =
    useRemoteFeatureEnabled("sales_purchase_order") || isRemoteConfigLoading;
  const isPartyInExpenseRemoteEnabled =
    useRemoteFeatureEnabled("party_in_expense") || isRemoteConfigLoading;
  const isItemWiseTaxRemoteEnabled =
    useRemoteFeatureEnabled("item_wise_tax") || isRemoteConfigLoading;

  const isPartyWiseExpenseAvailable =
    region.enablePartyWiseExpenseAndVat && isPartyInExpenseRemoteEnabled;

  const user = useUserStore((state) => state.user);
  const { isLoading: isInvitationDetailLoading } = useInvitationDetail();

  const permissionKey = routePermissionMapping[router.pathname];
  routePermissionMapping[asPathWithoutQuery];

  const hasAccess = useStaffPermissionCheck(permissionKey);

  const isPersonalFinanceRestrictedRoute =
    personalFinanceRestrictedRoutes.includes(router.pathname) ||
    personalFinanceRestrictedRoutes.includes(asPathWithoutQuery);

  const isArchivedBusinessRestrictedRoute =
    archivedBusinessRestrictedRoutes.includes(router.pathname) ||
    archivedBusinessRestrictedRoutes.includes(asPathWithoutQuery);

  const isAccountDeleteRoute =
    accountDeleteRoutes.includes(router.pathname) ||
    accountDeleteRoutes.includes(asPathWithoutQuery);

  const isReferAndEarnOrWinRoute =
    referAndEarnOrWinRoutes.includes(router.pathname) ||
    referAndEarnOrWinRoutes.includes(asPathWithoutQuery);

  const isPartyWiseExpenseRoute =
    partyWiseExpenseRoutes.includes(router.pathname) ||
    partyWiseExpenseRoutes.includes(asPathWithoutQuery);

  const isDeliveryNoteRestrictedRoute =
    deliveryNoteRestrictedRoutes.includes(router.pathname) ||
    deliveryNoteRestrictedRoutes.includes(asPathWithoutQuery);

  const isSalesPurchaseOrderRestrictedRoute =
    salesPurchaseOrderRestrictedRoutes.includes(router.pathname) ||
    salesPurchaseOrderRestrictedRoutes.includes(asPathWithoutQuery);

  const isItemWiseTaxRouteDisabled =
    !isItemWiseTaxRemoteEnabled &&
    (itemWiseTaxRestrictedRoutes.includes(router.pathname) ||
      itemWiseTaxRestrictedRoutes.includes(asPathWithoutQuery));

  const referralType = user?.referralType;

  const {
    role,
    business,
    isBusinessInfoLoading,
    fetchAndPopulateBusinessStore,
    transactionSettings,
  } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      business: state.business,
      permissions: state.permissions,
      isBusinessInfoLoading: state.isBusinessInfoLoading,
      fetchAndPopulateBusinessStore: state.fetchAndPopulateBusinessStore,
      transactionSettings: state.settings?.transactionSettings,
    })),
  );

  // Only restrict once settings have loaded, so the page is not bounced while
  // the business store is still being populated.
  const isDeliveryNoteRouteDisabled =
    isDeliveryNoteRestrictedRoute &&
    (!isDeliveryNoteRemoteEnabled ||
      (Boolean(transactionSettings) &&
        !transactionSettings.enableDeliveryNote));

  const isSalesPurchaseOrderRouteDisabled =
    isSalesPurchaseOrderRestrictedRoute &&
    (!isSalesPurchaseOrderRemoteEnabled ||
      (Boolean(transactionSettings) &&
        !transactionSettings.enableSalesPurchaseOrder));

  // Initially business will be null so we need to fallback to an empty object
  const { isPersonalFinance } = business || {};

  useEffect(() => {
    fetchAndPopulateBusinessStore();
  }, [fetchAndPopulateBusinessStore]);

  // handle page restrictions for business using permissions list
  useEffect(() => {
    if (!hasAccess && business && permissionKey && !isPersonalFinance) {
      // If the page being requested is not accessible to the user
      // Redirect to the dashboard page
      router.replace("/");
    }
  }, [hasAccess, permissionKey, router, isPersonalFinance, business]);

  // Code inside the useEffect will only be executed user is in personal finance
  useEffect(() => {
    if (isPersonalFinance && business) {
      if (isPersonalFinanceRestrictedRoute) {
        router.replace("/");
      }
    }
  }, [isPersonalFinance, router, business, isPersonalFinanceRestrictedRoute]);

  // Code inside following useEffect will only be executed if  current business is archived
  useEffect(() => {
    if (isCurrentBusinessArchived() && business) {
      if (isArchivedBusinessRestrictedRoute) {
        router.replace("/");
      }
    }
  }, [router, business, isArchivedBusinessRestrictedRoute]);

  // This will check for pages which need's admine role and isn't tied to a particula permission key
  const adminRoleRequiredRoutes = [
    "/settings/subscription",
    "/reports/staff-report",
    "/settings/taxes",
  ];
  const isPagesWithBusinessAdminRoleReq =
    adminRoleRequiredRoutes.includes(router.pathname) ||
    adminRoleRequiredRoutes.includes(asPathWithoutQuery);

  // Page check for other than business admin
  useEffect(() => {
    if (role && role !== "admin" && isPagesWithBusinessAdminRoleReq) {
      router.replace("/");
    }
  }, [isPagesWithBusinessAdminRoleReq, role, router]);

  useEffect(() => {
    if (!region.enableAccountDeletion && isAccountDeleteRoute) {
      router.replace("/");
    }
  }, [isAccountDeleteRoute, router]);

  useEffect(() => {
    if (!region.enableReferAndEarnOrWin && isReferAndEarnOrWinRoute) {
      router.replace("/");
    }
  }, [isReferAndEarnOrWinRoute, router]);

  useEffect(() => {
    if (!isPartyWiseExpenseAvailable && isPartyWiseExpenseRoute) {
      router.replace("/");
    }
  }, [isPartyWiseExpenseAvailable, isPartyWiseExpenseRoute, router]);

  useEffect(() => {
    if (isDeliveryNoteRouteDisabled) {
      router.replace("/");
    }
  }, [isDeliveryNoteRouteDisabled, router]);

  useEffect(() => {
    if (isSalesPurchaseOrderRouteDisabled) {
      router.replace("/");
    }
  }, [isSalesPurchaseOrderRouteDisabled, router]);

  useEffect(() => {
    if (isItemWiseTaxRouteDisabled) {
      router.replace("/");
    }
  }, [isItemWiseTaxRouteDisabled, router]);

  const isReferralTypeRestrictedRoute =
    referralType &&
    referralTypeRestrictedRoutes[referralType] &&
    (referralTypeRestrictedRoutes[referralType].includes(router.pathname) ||
      referralTypeRestrictedRoutes[referralType].includes(asPathWithoutQuery));

  useEffect(() => {
    if (isReferralTypeRestrictedRoute) {
      router.replace("/");
    }
  }, [isReferralTypeRestrictedRoute, router]);

  // bill gallery / notebook: hidden by the remote flag, or blocked until a
  // staff device updates to an app version that supports it
  const isBusinessToolRestrictedRoute =
    ((updateRequiredForBillGallery || !isBillGalleryRemoteEnabled) &&
      asPathWithoutQuery.startsWith("/business-tools/bill-gallery")) ||
    ((updateRequiredForNotebook || !isNotebookRemoteEnabled) &&
      asPathWithoutQuery.startsWith("/business-tools/notebook"));

  useEffect(() => {
    if (isBusinessToolRestrictedRoute) {
      router.replace("/");
    }
  }, [isBusinessToolRestrictedRoute, router]);

  const isPageWithoutBusinessRequired = [
    "/account-setup",
    "/choose-account",
    "/invitation/[code]",
  ].includes(router.pathname);

  /*
     Depending on the business being selected.
     It determines if a route is restricted or not
  */
  const isRestrictedToViewPage =
    (isPersonalFinance
      ? business && isPersonalFinanceRestrictedRoute
      : business && !hasAccess && permissionKey) ||
    (role !== "admin" && isPagesWithBusinessAdminRoleReq) ||
    (isArchivedBusinessRestrictedRoute && isCurrentBusinessArchived()) ||
    (!region.enableAccountDeletion && isAccountDeleteRoute) ||
    (!region.enableReferAndEarnOrWin && isReferAndEarnOrWinRoute) ||
    (!isPartyWiseExpenseAvailable && isPartyWiseExpenseRoute) ||
    isDeliveryNoteRouteDisabled ||
    isSalesPurchaseOrderRouteDisabled ||
    isItemWiseTaxRouteDisabled ||
    isReferralTypeRestrictedRoute ||
    isBusinessToolRestrictedRoute;

  if (
    !user ||
    isInvitationDetailLoading ||
    // feature visibility (and item-wise tax maths) depends on the remote
    // config, so nothing renders until it has loaded or failed
    isRemoteConfigLoading ||
    (!isPageWithoutBusinessRequired && !business) ||
    isRestrictedToViewPage ||
    !ready
  ) {
    return <Loader />;
  }

  return (
    <Fragment>
      {/* If there is already a business selected then we can consider
      business being switched. If we are going from not business to a business .
      In that case we shouldn't show the following RedirectLoader
       */}
      {/* {business && isBusinessInfoLoading && (
        <RedirectLoader>Switching Business...</RedirectLoader>
      )}*/}

      {children}
    </Fragment>
  );
}

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-overlay">
      <div className="flex items-center justify-center p-6 border shadow-5 rounded-5 border-border bg-secondary">
        <div className="flex items-center gap-3">
          <span className="animate-spin">
            <svg
              aria-hidden
              focusable={false}
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              fill="none"
              viewBox="0 0 19 19"
            >
              <path
                fill="#65636D"
                fillRule="evenodd"
                d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                clipRule="evenodd"
              ></path>
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
};

const ProtectedLayoutWrapper = (component) => {
  component.getLayout = (page) => <ProtectedLayout>{page}</ProtectedLayout>;
};

export { ProtectedLayout, ProtectedLayoutWrapper };

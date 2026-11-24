import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Dialog, DialogTrigger } from "./ui/dialog";
import {
  PAYMENT_TYPE,
  PAYMENT_TYPE_TRANS_KEY_MAPPING,
  PaymentDialogContent,
  PaymentForm,
} from "./sales/payment/payment-form";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useRouter } from "next/router";
import { usePartyDetail } from "@/features/parties/queries-mutations";
import { useBusinessStore } from "@/stores/business";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import { useShallow } from "zustand/react/shallow";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import {
  PartyAdjustBalanceDialogContent,
  PartyAdjustBalanceForm,
} from "@/features/parties/components/party-adjust-balance";
import { useTranslation } from "@/lib/next-i18next";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import { DeliveryNoteIcon, PurchaseOrderIcon } from "./icons";

export function AddTransactionDropdownMenu({
  children,
  party = false,
  hideSales = false,
  hidePurchase = false,
  hideIncome = false,
  hideExpense = false,
}) {
  const router = useRouter();
  const { t } = useTranslation();

  const { isPersonalFinance, enableIncomeTransaction } = useBusinessStore(
    useShallow((state) => ({
      isPersonalFinance: state.business.isPersonalFinance,
      enableIncomeTransaction:
        state.settings.transactionSettings.enableIncomeTransaction,
    })),
  );

  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();

  const { data: paymentAccounts } = usePaymentAccounts();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [paymentInDialogOpen, setPaymentInDialogOpen] = useState(false);
  const [paymentOutDialogOpen, setPaymentOutDialogOpen] = useState(false);
  const [adjustBalanceDialogOpen, setAdjustBalanceDialogOpen] = useState(false);

  const closeDropdownMenu = () => setDropdownOpen(false);

  const partyId = router.query.id;

  const { data: partyDetails, isFetching } = usePartyDetail(partyId, {
    enabled: party,
  });

  const paymentDetails = {
    party: partyDetails?.idx,
    party_details: {
      name: partyDetails?.name,
      balance: partyDetails?.balance || 0,
    },
  };

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  const hasManagePartyAdjustmentPerm = useStaffPermissionCheck(
    "manage_party_adjustment",
  );

  if (
    !hasManagePartyAdjustmentPerm &&
    !isPermissionCreateSale &&
    !isPermissionCreatePurchase &&
    !isPermissionCreateIncomeExpense
  )
    return null;

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        hidden={
          paymentInDialogOpen ||
          paymentOutDialogOpen ||
          incomeDialogOpen ||
          expenseDialogOpen ||
          adjustBalanceDialogOpen
        }
      >
        {isPersonalFinance || hideSales || !isPermissionCreateSale ? null : (
          <DropdownMenuItemLink
            type="sale"
            party={party}
            href="/sales-invoices/create"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <mask
                  id="mask0_13617_12948"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_13617_12948)">
                  <path
                    fill="currentColor"
                    d="M9.5 14.267a1.29 1.29 0 01-.95.383 1.29 1.29 0 01-.95-.383L1.734 8.4a1.384 1.384 0 01-.4-.967V2.667c0-.367.13-.681.391-.942.261-.261.575-.392.942-.392h4.767a1.384 1.384 0 01.967.4l5.866 5.884c.255.255.383.569.383.941s-.128.686-.383.942L9.5 14.267zm-.95-.934l4.767-4.766-5.883-5.9H2.667v4.766l5.883 5.9zm-4.217-8a.964.964 0 00.709-.291.964.964 0 00.292-.709.964.964 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.292.708c0 .278.098.514.292.709.195.194.43.291.708.291z"
                  ></path>
                </g>
              </svg>
            }
          >
            {t("salesInvoice")}
          </DropdownMenuItemLink>
        )}

        {isPersonalFinance ||
        hidePurchase ||
        !isPermissionCreatePurchase ? null : (
          <DropdownMenuItemLink
            type="purchase"
            party={party}
            href="/purchase/create"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <mask
                  id="mask0_13617_12958"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_13617_12958)">
                  <path
                    fill="currentColor"
                    d="M4.667 14.667c-.367 0-.681-.131-.942-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.942-.392.366 0 .68.13.941.392.261.26.392.575.392.941 0 .367-.13.68-.392.942a1.284 1.284 0 01-.941.392zm6.666 0c-.367 0-.68-.131-.941-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392.367 0 .68.13.942.392.26.26.391.575.391.941 0 .367-.13.68-.391.942a1.284 1.284 0 01-.942.392zM4.1 4l1.6 3.333h4.667L12.2 4H4.1zm-.633-1.333H13.3c.255 0 .45.113.583.341a.672.672 0 01.017.692l-2.367 4.267a1.336 1.336 0 01-.492.516c-.205.122-.43.184-.675.184H5.4L4.666 10H12c.189 0 .347.064.475.192a.645.645 0 01.191.475.645.645 0 01-.191.475.645.645 0 01-.475.191H4.667c-.5 0-.878-.22-1.134-.658-.255-.439-.266-.875-.033-1.308l.9-1.634L2 2.667h-.667a.645.645 0 01-.475-.192A.645.645 0 01.667 2c0-.189.063-.347.191-.475a.645.645 0 01.475-.192h1.084a.67.67 0 01.35.1.621.621 0 01.25.284l.45.95z"
                  ></path>
                </g>
              </svg>
            }
          >
            {t("purchase")}
          </DropdownMenuItemLink>
        )}

        {isPermissionCreateSale && (
          <PaymentInOutDropdownMenuItem
            open={paymentInDialogOpen}
            dataNotReady={isFetching}
            onOpenChange={setPaymentInDialogOpen}
            type={PAYMENT_TYPE.paymentIn}
            paymentDetails={paymentDetails}
            closeDropdownMenu={closeDropdownMenu}
          />
        )}

        {isPermissionCreatePurchase && (
          <PaymentInOutDropdownMenuItem
            dateNotReady={isFetching}
            open={paymentOutDialogOpen}
            onOpenChange={setPaymentOutDialogOpen}
            type={PAYMENT_TYPE.paymentOut}
            paymentDetails={paymentDetails}
            closeDropdownMenu={closeDropdownMenu}
          />
        )}

        {isPersonalFinance || !isPermissionCreateSale ? null : (
          <DropdownMenuItemLink
            type="estimate"
            party={party}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <mask
                  id="mask0_6985_13030"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_6985_13030)">
                  <path
                    fill="currentColor"
                    d="M11.333 13.334a.32.32 0 00.234-.1.32.32 0 00.1-.234v-2a.32.32 0 00-.1-.233.32.32 0 00-.467 0A.32.32 0 0011 11v2a.32.32 0 00.1.233.32.32 0 00.233.1zm0-3.334a.32.32 0 00.234-.1.32.32 0 000-.466.32.32 0 00-.467 0 .32.32 0 00-.1.233.32.32 0 00.1.233.32.32 0 00.233.1zm-6-.666h1.784A4.394 4.394 0 018.084 8h-2.75a.645.645 0 00-.476.19.645.645 0 00-.191.476c0 .189.064.347.191.475a.645.645 0 00.475.192zm0 2.666h1.384a4.489 4.489 0 010-1.333H5.333a.645.645 0 00-.475.191.645.645 0 00-.191.476c0 .188.064.347.191.475a.645.645 0 00.475.191zm-2 2.667c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 13.334V2.667c0-.367.13-.68.392-.942.26-.261.575-.392.941-.392h4.784a1.316 1.316 0 01.933.384l3.233 3.233a1.318 1.318 0 01.383.933v.984a4.247 4.247 0 00-.65-.15 4.602 4.602 0 00-.683-.05V6H8.667a.645.645 0 01-.475-.191A.645.645 0 018 5.333V2.667H3.333v10.666h3.784a4.395 4.395 0 00.967 1.333h-4.75zm8-6.667c.923 0 1.709.325 2.359.975.65.65.975 1.436.975 2.359 0 .922-.325 1.708-.975 2.358-.65.65-1.436.975-2.359.975a3.213 3.213 0 01-2.358-.975A3.213 3.213 0 018 11.334c0-.923.325-1.709.975-2.359A3.213 3.213 0 0111.333 8z"
                  ></path>
                </g>
              </svg>
            }
            href="/quotations/create"
          >
            {t("quotation")}
          </DropdownMenuItemLink>
        )}

        {isPersonalFinance || !isPermissionCreateSale ? null : (
          <DropdownMenuItemLink
            party={party}
            type="sale-return"
            icon={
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
            }
            href="/sales-return/create"
          >
            {t("salesReturn")}
          </DropdownMenuItemLink>
        )}

        {isPersonalFinance || !isPermissionCreatePurchase ? null : (
          <DropdownMenuItemLink
            party={party}
            type="purchase-return"
            icon={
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
                  d="M3.983 14.313c.234.236.516.353.847.353.33 0 .614-.116.85-.35.235-.233.353-.515.353-.846 0-.331-.116-.614-.35-.85a1.147 1.147 0 00-.846-.354c-.331 0-.615.117-.85.35a1.147 1.147 0 00-.354.847c0 .33.117.614.35.85zm6.733 0c.234.236.516.353.847.353.331 0 .614-.116.85-.35.236-.233.354-.515.354-.846 0-.331-.117-.614-.35-.85a1.147 1.147 0 00-.847-.354c-.33 0-.614.117-.85.35a1.147 1.147 0 00-.354.847c0 .33.117.614.35.85zM1.534 2.333h.8l2.467 5.4L3.733 9.7c-.189.344-.174.683.045 1.016.218.334.537.5.955.5h7.534a.488.488 0 00.5-.497.488.488 0 00-.144-.358.482.482 0 00-.356-.145H4.583l.934-1.733h5.05c.232 0 .445-.064.64-.192.195-.127.354-.297.476-.508L14 3.45a.459.459 0 00-.008-.484.469.469 0 00-.43-.233.481.481 0 00-.429.25L10.6 7.4H5.8L3.1 1.616a.456.456 0 00-.18-.21.504.504 0 00-.27-.073H1.533a.488.488 0 00-.5.497c0 .143.048.262.144.358a.482.482 0 00.356.145zM5.5 4.01v-.026a.604.604 0 000 .026z"
                  clipRule="evenodd"
                ></path>
                <path fill="currentColor" d="M10 4H6h4z"></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M10 4H6M7.5 5.5L6 4l1.5-1.5"
                ></path>
              </svg>
            }
            href="/purchase-return/create"
          >
            {t("purchaseReturn")}
          </DropdownMenuItemLink>
        )}

        {hideExpense ||
        !isPermissionCreateIncomeExpense ||
        !isPartyWiseExpenseEnabled ? null : (
          <DropdownMenuItemLink
            type="expense"
            party={party}
            href="/expense/create"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <mask
                  id="mask0_7131_7930"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_7131_7930)">
                  <path
                    fill="currentColor"
                    d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h9.334c.366 0 .68.13.941.392.261.26.392.575.392.941V5h-1.333V3.333H3.333v9.334h9.334V11H14v1.667c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm5.334-2.667c-.367 0-.68-.13-.942-.391A1.284 1.284 0 017.333 10V6c0-.367.13-.68.392-.942.261-.26.575-.391.942-.391h4.666c.367 0 .68.13.942.391.261.261.392.575.392.942v4c0 .367-.13.68-.392.942a1.284 1.284 0 01-.942.391H8.667zM13.333 10V6H8.667v4h4.666zm-2.666-1a.964.964 0 00.708-.292.965.965 0 00.292-.708.965.965 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.291.708c0 .278.097.514.291.708.195.195.43.292.709.292z"
                  ></path>
                </g>
              </svg>
            }
          >
            {t("expense")}
          </DropdownMenuItemLink>
        )}

        {party ||
        hideExpense ||
        !isPermissionCreateIncomeExpense ||
        isPartyWiseExpenseEnabled ? null : (
          <IncomeExpenseDropdownMenuItem
            type="expense"
            open={expenseDialogOpen}
            paymentAccounts={paymentAccounts}
            onOpenChange={setExpenseDialogOpen}
            closeDropdownMenu={closeDropdownMenu}
          />
        )}

        {party ||
        hideIncome ||
        !enableIncomeTransaction ||
        !isPermissionCreateIncomeExpense ? null : (
          <IncomeExpenseDropdownMenuItem
            type="income"
            open={incomeDialogOpen}
            paymentAccounts={paymentAccounts}
            onOpenChange={setIncomeDialogOpen}
            closeDropdownMenu={closeDropdownMenu}
          />
        )}

        {party && hasManagePartyAdjustmentPerm && (
          <AdjustBalanceDropdownMenuItem
            party={partyDetails?.idx}
            balance={partyDetails?.balance}
            open={adjustBalanceDialogOpen}
            onOpenChange={setAdjustBalanceDialogOpen}
            closeDropdownMenu={closeDropdownMenu}
          />
        )}

        {isDeliveryNoteEnabled &&
          !isPersonalFinance &&
          isPermissionCreateSale && (
            <DropdownMenuItemLink
              type="delivery-note"
              party={party}
              href="/delivery-note/create"
              icon={<DeliveryNoteIcon />}
            >
              {t("deliveryNote")}
            </DropdownMenuItemLink>
          )}
        {/* `hideSales`/`hidePurchase` only drop the invoice items (the dashboard
            has its own buttons for those), never the orders. */}
        {isSalesPurchaseOrderEnabled &&
          !isPersonalFinance &&
          isPermissionCreateSale && (
            <DropdownMenuItemLink
              type="sales-order"
              party={party}
              href="/sales-order/create"
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 16 16"
                >
                  <path
                    fill="currentColor"
                    d="M11.532 2q.47 0 .803.336.332.336.332.81v3.998a3.6 3.6 0 0 0-.941-.271V3.146a.19.19 0 0 0-.061-.134.18.18 0 0 0-.133-.062H3.135a.19.19 0 0 0-.133.062.19.19 0 0 0-.06.134v8.708h3.896q.06.375.177.721.115.346.31.657l-.057.059-.828-.737-.892.779-.894-.78-.892.78-.893-.78-.869.78V3.146q0-.474.332-.81A1.1 1.1 0 0 1 3.135 2zm-4.36 7.373q-.106.228-.178.462-.073.235-.114.488H3.81v-.95zm3.401-2.462q-.646.03-1.219.283-.57.252-1.023.667h-4.52v-.95zm.283-2.462V5.4H3.811v-.95z"
                  ></path>
                  <rect
                    width="5.994"
                    height="5.994"
                    x="8.336"
                    y="8.336"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="0.672"
                    rx="2.997"
                  ></rect>
                  <g clipPath="url(#clip0_1184_16891)">
                    <path
                      fill="#fff"
                      d="M10.166 12.5h.238l1.629-1.63-.237-.237-1.63 1.63zm-.166.333a.16.16 0 0 1-.12-.048.16.16 0 0 1-.047-.118v-.405a.33.33 0 0 1 .096-.233l2.104-2.1a.4.4 0 0 1 .11-.07.345.345 0 0 1 .256 0 .3.3 0 0 1 .109.074l.23.234q.05.045.072.108a.36.36 0 0 1 0 .252.3.3 0 0 1-.073.11l-2.1 2.1a.32.32 0 0 1-.233.096zm1.912-2.079-.117-.12.238.237z"
                    ></path>
                  </g>
                  <defs>
                    <clipPath id="clip0_1184_16891">
                      <path fill="#fff" d="M9.334 9.333h4v4h-4z"></path>
                    </clipPath>
                  </defs>
                </svg>
              }
            >
              {t("salesOrder")}
            </DropdownMenuItemLink>
          )}
        {isSalesPurchaseOrderEnabled &&
          !isPersonalFinance &&
          isPermissionCreatePurchase && (
            <DropdownMenuItemLink
              type="purchase-order"
              party={party}
              href="/purchase-order/create"
              icon={<PurchaseOrderIcon />}
            >
              {t("purchaseOrder")}
            </DropdownMenuItemLink>
          )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DropdownMenuItemLink({ type, party, href, icon, children }) {
  const router = useRouter();

  return (
    <DropdownMenuItem
      onSelect={(e) => {
        e.preventDefault();

        const params = new URLSearchParams();
        if (party) {
          const partyId = router.query.id;
          params.set("partyId", partyId);
        }
        mixpanel.trackTransactionCTA({ type });
        const queryString = params.toString();
        router.push(queryString ? `${href}?${queryString}` : href);
      }}
    >
      <DropdownMenuIcon>{icon}</DropdownMenuIcon>
      {children}
    </DropdownMenuItem>
  );
}

function IncomeExpenseDropdownMenuItem({
  type,
  open,
  onOpenChange,
  paymentAccounts,
  closeDropdownMenu,
}) {
  const { t } = useTranslation();
  const {
    data: serialNumbers,
    isLoading: isSerialLoading,
    isFetching: isSerialFetching,
  } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type,
    data: serialNumbers,
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (open === false) {
          closeDropdownMenu();
        }
        onOpenChange(open);
      }}
    >
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            mixpanel.trackTransactionCTA({ type });
          }}
        >
          <DropdownMenuIcon>
            {type === "income" ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <path
                  fill="currentColor"
                  d="M9 9a1.929 1.929 0 01-1.417-.584A1.929 1.929 0 017 7c0-.556.194-1.028.583-1.417A1.929 1.929 0 019 5c.556 0 1.028.194 1.417.583.389.39.583.861.583 1.417 0 .555-.194 1.028-.583 1.416A1.929 1.929 0 019 9zm-5.333 2.333a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V3.666c0-.274.098-.51.293-.706a.963.963 0 01.707-.293h10.666c.275 0 .51.097.707.293a.963.963 0 01.293.707v6.666c0 .275-.098.51-.293.706a.963.963 0 01-.707.294H3.667zm1.666-1h7.334c0-.466.16-.86.483-1.183a1.61 1.61 0 011.183-.484V5.333a1.61 1.61 0 01-1.183-.483 1.61 1.61 0 01-.483-1.183H5.333c0 .466-.16.86-.483 1.183a1.61 1.61 0 01-1.183.483v3.333c.466 0 .86.162 1.183.484.322.322.483.716.483 1.183zm8 3H1.667a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V4.666h1v7.667h11.666v1z"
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
                <mask
                  id="mask0_7131_7930"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_7131_7930)">
                  <path
                    fill="currentColor"
                    d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h9.334c.366 0 .68.13.941.392.261.26.392.575.392.941V5h-1.333V3.333H3.333v9.334h9.334V11H14v1.667c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm5.334-2.667c-.367 0-.68-.13-.942-.391A1.284 1.284 0 017.333 10V6c0-.367.13-.68.392-.942.261-.26.575-.391.942-.391h4.666c.367 0 .68.13.942.391.261.261.392.575.392.942v4c0 .367-.13.68-.392.942a1.284 1.284 0 01-.942.391H8.667zM13.333 10V6H8.667v4h4.666zm-2.666-1a.964.964 0 00.708-.292.965.965 0 00.292-.708.965.965 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.291.708c0 .278.097.514.291.708.195.195.43.292.709.292z"
                  ></path>
                </g>
              </svg>
            )}
          </DropdownMenuIcon>
          {t(type)}
        </DropdownMenuItem>
      </DialogTrigger>

      <IncomeExpenseDialogContent
        type={type}
        isSerialLoading={isSerialLoading || isSerialFetching}
      >
        <IncomeExpenseForm
          prevSerialNumber={prevSerialNumber}
          paymentMethods={paymentAccounts}
          onSaveExpense={() => {
            onOpenChange(false);
            closeDropdownMenu();
          }}
        />
      </IncomeExpenseDialogContent>
    </Dialog>
  );
}

function PaymentInOutDropdownMenuItem({
  type,
  paymentDetails,
  open,
  dataNotReady,
  onOpenChange,
  closeDropdownMenu,
}) {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (open === false) {
          closeDropdownMenu();
        }
        onOpenChange(open);
      }}
    >
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            mixpanel.trackTransactionCTA({ type });
          }}
        >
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
                  d="M11.84 1.87v5.12M13.888 4.941L11.84 6.99 9.792 4.941"
                ></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
                ></path>
                <path
                  stroke="currentColor"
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
                <path fill="currentColor" d="M11.84 6.99V1.87v5.12z"></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M11.84 6.99V1.87M9.792 3.917l2.049-2.048 2.048 2.048M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
                ></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M1.6 6.38h2.157a1.92 1.92 0 110 3.84H1.6"
                ></path>
              </svg>
            )}
          </DropdownMenuIcon>
          {t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type])}
        </DropdownMenuItem>
      </DialogTrigger>

      <PaymentDialogContent dataNotReady={dataNotReady} type={type}>
        <PaymentForm
          paymentDetails={paymentDetails}
          closeDialog={() => {
            onOpenChange(false);
            closeDropdownMenu();
          }}
        />
      </PaymentDialogContent>
    </Dialog>
  );
}

function AdjustBalanceDropdownMenuItem({
  open,
  party,
  balance,
  onOpenChange,
  closeDropdownMenu,
}) {
  const closeDialog = () => onOpenChange(false);
  const { t } = useTranslation();
  const [hideDialogOnImagePreview, setHideDialogOnImagePreview] =
    useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (open === false) closeDropdownMenu();
        onOpenChange(open);
      }}
    >
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
          }}
        >
          <DropdownMenuIcon>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <path
                fill="currentColor"
                d="M4.667 2.667v10.666zm0 10.666L2 10.667zm0 0 2.666-2.666zm6.666-10.666v10.666zm0 0L14 5.333zm0 0L8.667 5.333z"
              ></path>
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M4.667 2.667v10.666m0 0L2 10.667m2.667 2.666 2.666-2.666m4-8v10.666m0-10.666L14 5.333m-2.667-2.666L8.667 5.333"
              ></path>
            </svg>
          </DropdownMenuIcon>
          {t("adjustBalance")}
        </DropdownMenuItem>
      </DialogTrigger>
      <PartyAdjustBalanceDialogContent hidden={hideDialogOnImagePreview}>
        <PartyAdjustBalanceForm
          partyBalance={balance}
          partyId={party}
          setHideDialogOnImagePreview={setHideDialogOnImagePreview}
          afterSuccess={() => {
            closeDialog();
            closeDropdownMenu();
          }}
        />
      </PartyAdjustBalanceDialogContent>
    </Dialog>
  );
}

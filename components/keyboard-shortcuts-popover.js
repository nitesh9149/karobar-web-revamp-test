import { useRouter } from "next/router";
import { CrossIcon } from "./icons";
import { IconButton } from "./ui/icon-button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { BodyMd, HeadingLg, HeadingMd } from "./ui/typography";
import { Fragment, useState } from "react";
import {
  PaymentDialogContent,
  PaymentForm,
} from "./sales/payment/payment-form";
import { Dialog } from "./ui/dialog";
import { AddEditPartyWithCustomField } from "@/features/parties/components/add-edit-party-with-custom-field";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useHotKeys } from "@/hooks/use-hot-keys";
import { useTranslation } from "next-i18next";
import { isCurrentBusinessArchived } from "@/utils";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";

function KeyboardShortCutsPopover({ shortCuts, handleToggleSidebar }) {
  const { push } = useRouter();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [paymentInDialogOpen, setPaymentInDialogOpen] = useState(false);
  const [paymentOutDialogOpen, setPaymentOutDialogOpen] = useState(false);
  const [partyDialogOpen, setPartyDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();

  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionCreateCustomer = useStaffPermissionCheck("create_customer");
  const isPermissionCreateSupplier = useStaffPermissionCheck("create_supplier");

  useHotKeys("alt+s", () => push("/sales-invoices/create"), {
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+p", () => push("/purchase/create"), {
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+c", () => push("/sales-return/create"), {
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+d", () => push("/purchase-return/create"), {
    preventDefault: true,
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+q", () => push("/quotations/create"), {
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+v", () => push("/delivery-note/create"), {
    preventDefault: true,
    enabled:
      isDeliveryNoteEnabled &&
      isPermissionCreateSale &&
      !isPersonalFinance &&
      !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+f", () => push("/sales-order/create"), {
    preventDefault: true,
    enabled:
      isSalesPurchaseOrderEnabled &&
      isPermissionCreateSale &&
      !isPersonalFinance &&
      !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+g", () => push("/purchase-order/create"), {
    preventDefault: true,
    enabled:
      isSalesPurchaseOrderEnabled &&
      isPermissionCreatePurchase &&
      !isPersonalFinance &&
      !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+m", () => push("/inventory/add"), {
    enabled: !isPersonalFinance && !isCurrentBusinessArchived(),
  });

  useHotKeys("shift+i", () => push("/inventory"), {
    enabled: !isPersonalFinance,
  });

  useHotKeys("alt+i", () => setPaymentInDialogOpen(true), {
    checkDialogInDOM: true,
    enabled: isPermissionCreateSale && !isCurrentBusinessArchived(),
  });

  useHotKeys("alt+o", () => setPaymentOutDialogOpen(true), {
    checkDialogInDOM: true,
    enabled: isPermissionCreatePurchase && !isCurrentBusinessArchived(),
  });

  useHotKeys(
    "alt+e",
    () =>
      isPartyWiseExpenseEnabled
        ? push("/expense/create")
        : setExpenseDialogOpen(true),
    {
      preventDefault: true,
      checkDialogInDOM: true,
      enabled: isPermissionCreateIncomeExpense && !isCurrentBusinessArchived(),
    },
  );

  useHotKeys("alt+n", () => setPartyDialogOpen(true), {
    enabled:
      (isPermissionCreateCustomer || isPermissionCreateSupplier) &&
      !isCurrentBusinessArchived(),
  });

  useHotKeys("shift+m", () => handleToggleSidebar(), {
    checkDialogInDOM: true,
  });

  useHotKeys("shift+d", () => push("/"));
  useHotKeys("shift+p", () => push("/parties"));
  useHotKeys("shift+e", () => push("/expense"));
  useHotKeys("shift+q", () => push("/quick-pos"));
  useHotKeys("shift+s", () => push("/settings/general-settings/"));
  useHotKeys("shift+r", () => push("/reports"));
  useHotKeys("shift+h", () => push("/help-and-supports"));
  useHotKeys("shift+k", () => setOpen(true), { checkDialogInDOM: true });

  return (
    <Fragment>
      <Popover open={open} onOpenChange={setOpen}>
        <Tooltip>
          <PopoverTrigger asChild>
            <TooltipTrigger asChild>
              <IconButton className="bg-transparent" intent="neutralSoft">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <mask
                    id="mask0_2135_6982"
                    style={{ maskType: "alpha" }}
                    width="20"
                    height="20"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2135_6982)">
                    <path
                      fill="currentColor"
                      d="M2.5 17.5c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V5c0-.458.164-.85.49-1.177.326-.327.719-.49 1.177-.49h15c.459 0 .85.163 1.177.49.327.326.49.719.49 1.177v10.833c0 .459-.163.85-.49 1.177-.326.327-.718.49-1.177.49h-15zm0-1.667h15V5h-15v10.833zm4.583-1.666h5.834a.4.4 0 00.292-.125.4.4 0 000-.584.4.4 0 00-.292-.125H7.084a.4.4 0 00-.292.125.4.4 0 000 .584.4.4 0 00.292.125zM5 8.333c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zM5 11.667c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 005 10a.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.807.807 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 0015 10a.807.807 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24z"
                    ></path>
                  </g>
                </svg>
              </IconButton>
            </TooltipTrigger>
          </PopoverTrigger>
          <TooltipContent title={t("keyboardShortcuts")} shortCut="Shift+K" />
        </Tooltip>

        <PopoverContent
          align="start"
          sideOffset={30}
          collisionPadding={20}
          occupyAvailableHeight
          className="shadow-5 w-fit border border-border data-[state=closed]:!fade-out-100 data-[state=open]:!fade-in-100 data-[side=bottom]:!slide-in-from-top-0 data-[side=bottom]:!slide-in-from-right  data-[state=closed]:!slide-out-to-right data-[state=closed]:!zoom-out-100 data-[state=open]:!zoom-in-100 sm:w-[400px] bg-secondary overflow-y-auto scrollbar-none"
        >
          <div className="flex justify-between border-b-[1px] border-border pb-4 mb-4">
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <mask
                  id="mask0_2135_6982"
                  style={{ maskType: "alpha" }}
                  width="20"
                  height="20"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                </mask>
                <g mask="url(#mask0_2135_6982)">
                  <path
                    fill="currentColor"
                    d="M2.5 17.5c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V5c0-.458.164-.85.49-1.177.326-.327.719-.49 1.177-.49h15c.459 0 .85.163 1.177.49.327.326.49.719.49 1.177v10.833c0 .459-.163.85-.49 1.177-.326.327-.718.49-1.177.49h-15zm0-1.667h15V5h-15v10.833zm4.583-1.666h5.834a.4.4 0 00.292-.125.4.4 0 000-.584.4.4 0 00-.292-.125H7.084a.4.4 0 00-.292.125.4.4 0 000 .584.4.4 0 00.292.125zM5 8.333c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zM5 11.667c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 005 10a.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.807.807 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 0015 10a.807.807 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24z"
                  ></path>
                </g>
              </svg>
              <HeadingLg>{t("keyboardShortcuts")}</HeadingLg>
            </div>
            <PopoverClose asChild>
              <IconButton size="2" intent="ghost">
                <CrossIcon />
              </IconButton>
            </PopoverClose>
          </div>
          <div>
            {shortCuts?.addingData?.length > 0 && (
              <Fragment>
                <HeadingMd className="pb-2">{t("forAddingData")}</HeadingMd>
                <ul className="border-b-[1px] border-border pb-4 mb-4">
                  {shortCuts.addingData.map(({ label, key }) => (
                    <li
                      key={key}
                      className="flex justify-between gap-x-2 px-2 py-2"
                    >
                      <BodyMd>{t(label)}</BodyMd>
                      <BodyMd className="text-default-secondary">{key}</BodyMd>
                    </li>
                  ))}
                </ul>
              </Fragment>
            )}

            <HeadingMd className="pb-2">{t("forGoingToPages")}</HeadingMd>
            <ul>
              {shortCuts.toPages.map(({ label, key }) => (
                <li
                  key={key}
                  className="flex justify-between gap-x-2 px-2 py-2"
                >
                  <BodyMd>{t(label)}</BodyMd>
                  <BodyMd className="text-default-secondary">{key}</BodyMd>
                </li>
              ))}
            </ul>
          </div>
        </PopoverContent>
      </Popover>

      <AddEditPartyWithCustomField
        open={partyDialogOpen}
        onOpenChange={setPartyDialogOpen}
      />

      {!isPartyWiseExpenseEnabled && (
        <AddEditIncomeExpenseDialogWrapper
          type="expense"
          open={expenseDialogOpen}
          onOpenChange={setExpenseDialogOpen}
        />
      )}

      <Dialog open={paymentInDialogOpen} onOpenChange={setPaymentInDialogOpen}>
        <PaymentDialogContent type="payment-in" isEditMode={false}>
          <PaymentForm closeDialog={() => setPaymentInDialogOpen(false)} />
        </PaymentDialogContent>
      </Dialog>

      <Dialog
        open={paymentOutDialogOpen}
        onOpenChange={setPaymentOutDialogOpen}
      >
        <PaymentDialogContent type="payment-out" isEditMode={false}>
          <PaymentForm closeDialog={() => setPaymentOutDialogOpen(false)} />
        </PaymentDialogContent>
      </Dialog>
    </Fragment>
  );
}

export { KeyboardShortCutsPopover };

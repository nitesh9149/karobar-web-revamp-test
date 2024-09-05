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
import { Fragment, useEffect, useState } from "react";
import {
  PaymentDialogContent,
  PaymentForm,
} from "./sales/payment/payment-form";
import { Dialog } from "./ui/dialog";
import { AddEditPartyWithCustomField } from "@/features/parties/components/add-edit-party-with-custom-field";
import { OS_TYPES, useOsMatch } from "@/hooks/use-os";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useBusinessStore } from "@/stores/business";

function KeyboardShortCutsPopover({ handleToggleSidebar }) {
  const { push } = useRouter();
  const [open, setOpen] = useState(false);
  const [paymentInDialogOpen, setPaymentInDialogOpen] = useState(false);
  const [paymentOutDialogOpen, setPaymentOutDialogOpen] = useState(false);
  const [partyDialogOpen, setPartyDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const isMacOs = useOsMatch({ initialValue: false, os: OS_TYPES.MAC });
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  useEffect(() => {
    function handleKeyDown(event) {
      const activeElement = document.activeElement;

      if (
        activeElement.tagName === "INPUT" ||
        activeElement.tagName === "TEXTAREA" ||
        activeElement.isContentEditable
      ) {
        return;
      }

      // key must be case insensitive
      // https://blog.andri.co/022-should-i-use-ecode-or-ekey-when-handling-keyboard-events/
      const eKey = event.key.toLowerCase();

      // altKey represents alt in windows and option in mac
      const altKey = event.altKey;
      const shiftKey = event.shiftKey;

      let href;

      // These shortcuts are only available for business profile
      if (!isPersonalFinance) {
        if (altKey && eKey === "s") {
          href = "/sales-invoices/create";
        }

        if (altKey && eKey === "p") {
          href = "/purchase/create";
        }

        if (altKey && eKey === "c") {
          href = "/sales-return/create";
        }

        if (altKey && eKey === "d") {
          // prevent the default behavior of this key combination
          event.preventDefault();
          href = "/purchase-return/create";
        }

        if (altKey && eKey === "q") {
          href = "/quotations/create";
        }

        if (altKey && eKey === "m") {
          href = "/inventory/add";
        }

        if (shiftKey && eKey === "i") {
          href = "/inventory";
        }
      }

      if (altKey && eKey === "i") {
        setPaymentInDialogOpen((prev) => !prev);
      }

      if (altKey && eKey === "o") {
        setPaymentOutDialogOpen((prev) => !prev);
      }

      if (altKey && eKey === "x") {
        setExpenseDialogOpen((prev) => !prev);
      }

      if (altKey && eKey === "n") {
        setPartyDialogOpen((prev) => !prev);
      }

      if (shiftKey && eKey === "m") {
        handleToggleSidebar();
      }

      if (shiftKey && eKey === "d") {
        href = "/";
      }

      if (shiftKey && eKey === "p") {
        href = "/parties";
      }

      if (shiftKey && eKey === "x") {
        href = "/expense";
      }

      if (shiftKey && eKey === "s") {
        href = "/settings/general-settings/";
      }

      if (shiftKey && eKey === "r") {
        href = "/reports";
      }

      if (shiftKey && eKey === "h") {
        href = "/help-and-supports";
      }

      if (shiftKey && eKey === "k") {
        setOpen((prev) => !prev);
      }

      if (href) {
        push(href);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleToggleSidebar, isPersonalFinance, push]);

  const keyboardShortcutList = getOsAndProfileTypeSpecificKeyboardShortcutList(
    isMacOs,
    isPersonalFinance
  );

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
          <TooltipContent title="Keyboard Shortcut" shortCut="Shift+K" />
        </Tooltip>

        <PopoverContent
          align="start"
          sideOffset={30}
          collisionPadding={15}
          occupyAvailableHeight
          className="w-fit data-[state=closed]:!fade-out-100 data-[state=open]:!fade-in-100 data-[side=bottom]:!slide-in-from-top-0 data-[side=bottom]:!slide-in-from-right  data-[state=closed]:!slide-out-to-right data-[state=closed]:!zoom-out-100 data-[state=open]:!zoom-in-100 sm:w-[400px] bg-background overflow-y-auto scrollbar-none"
        >
          <header className="flex justify-between border-b-[1px] border-border pb-4 mb-4">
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
              <HeadingLg>Keyboard Shortcuts</HeadingLg>
            </div>
            <PopoverClose asChild>
              <IconButton size="2" intent="ghost">
                <CrossIcon />
              </IconButton>
            </PopoverClose>
          </header>
          <div>
            <HeadingMd className="pb-2">For Adding Data</HeadingMd>
            <ul className="border-b-[1px] border-border pb-4 mb-4">
              {keyboardShortcutList.addingData.map(({ label, key }) => (
                <li
                  key={key}
                  className="flex justify-between gap-x-2 px-2 py-2"
                >
                  <BodyMd>{label}</BodyMd>
                  <BodyMd className="text-default-secondary">{key}</BodyMd>
                </li>
              ))}
            </ul>
            <HeadingMd className="pb-2">For Going to Pages</HeadingMd>
            <ul>
              {keyboardShortcutList.toPages.map(({ label, key }) => (
                <li
                  key={key}
                  className="flex justify-between gap-x-2 px-2 py-2"
                >
                  <BodyMd>{label}</BodyMd>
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

      <AddEditIncomeExpenseDialogWrapper
        type="expense"
        open={expenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
      />
    </Fragment>
  );
}

function getOsAndProfileTypeSpecificKeyboardShortcutList(
  isMacOs,
  isPersonalFinance
) {
  const altKey = isMacOs ? "⌥ " : "Alt +  ";

  return {
    addingData: [
      isPersonalFinance ? null : { label: "Sales Invoice", key: `${altKey} S` },
      isPersonalFinance
        ? null
        : { label: "Purchase Invoice", key: `${altKey} P` },
      { label: "Payment In", key: `${altKey} I` },
      { label: "Payment Out", key: `${altKey} O` },
      isPersonalFinance ? null : { label: "Sales Return", key: `${altKey} C` },
      isPersonalFinance
        ? null
        : { label: "Purchase Return", key: `${altKey} D` },
      isPersonalFinance ? null : { label: "Quotation", key: `${altKey} Q` },
      { label: "Expense", key: `${altKey} X` },
      isPersonalFinance ? null : { label: "Add Item", key: `${altKey} M` },
      { label: "Party", key: `${altKey} N` },
      // filter null
    ].filter(Boolean),

    toPages: [
      { label: "Dashboard", key: "Shift + D" },
      { label: "Parties", key: "Shift + P" },
      isPersonalFinance ? null : { label: "Inventory", key: "Shift + I" },
      { label: "Expense", key: "Shift + X" },
      { label: "Settings", key: "Shift + S" },
      { label: "Reports", key: "Shift + R" },
      { label: "Help & Support", key: "Shift + H" },
      { label: "Keyboard Shortcuts", key: "Shift + K" },
      { label: "Toggle Sidebar", key: "Shift + M" },
      { label: "Close Dialog", key: "Esc" },
      // filter null
    ].filter(Boolean),
  };
}

export { KeyboardShortCutsPopover };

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
import { useEffect, useState } from "react";

function KeyboardShortCutsPopover() {
  const { push } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      // https://blog.andri.co/022-should-i-use-ecode-or-ekey-when-handling-keyboard-events/

      // key must be case insensitive
      const eKey = event.key.toLowerCase();
      const altKey = event.altKey;
      const shiftKey = event.shiftKey;

      let href;

      if (altKey && eKey === "s") {
        href = "/sales-invoices/create";
      } else if (altKey && eKey === "p") {
        href = "/purchase/create";
      } else if (altKey && eKey === "l") {
        href = "/payment-in/";
      } else if (altKey && eKey === "o") {
        href = "/payment-out/";
      } else if (altKey && eKey === "c") {
        href = "/sales-return/create";
      } else if (altKey && eKey === "d") {
        href = "/purchase-return/create";
      } else if (altKey && eKey === "q") {
        href = "/quotations/create";
      } else if (altKey && eKey === "x") {
        href = "/expense";
      } else if (altKey && eKey === "m") {
        href = "/inventory/add";
      } else if (altKey && eKey === "n") {
        href = "/parties";
      } else if (shiftKey && eKey === "s") {
        href = "/";
      } else if (shiftKey && eKey === "p") {
        href = "/parties";
      } else if (shiftKey && eKey === "i") {
        href = "/inventory";
      } else if (shiftKey && eKey === "x") {
        href = "/expense";
      } else if (shiftKey && eKey === "s") {
        href = "/settings/general-settings/";
      } else if (shiftKey && eKey === "r") {
        href = "/reports";
      } else if (shiftKey && eKey === "h") {
        href = "/help-and-supports";
      } else if (shiftKey && eKey === "k") {
        setOpen((prev) => !prev);
      }

      if (href) {
        push(href);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [push]);

  return (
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
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-default-secondary">{key}</BodyMd>
              </li>
            ))}
          </ul>
          <HeadingMd className="pb-2">For Going to Pages</HeadingMd>
          <ul>
            {keyboardShortcutList.toPages.map(({ label, key }) => (
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-default-secondary">{key}</BodyMd>
              </li>
            ))}
          </ul>
          {/* <HeadingMd className="pb-2">Navigation</HeadingMd>
          <ul>
            {keyboardShortcutList.navigation.map(({ label, key }) => (
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-default-secondary">{key}</BodyMd>
              </li>
            ))}
          </ul> */}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const keyboardShortcutList = {
  addingData: [
    { label: "Sales Invoice", key: "Alt + S" },
    { label: "Purchase Invoice", key: "Alt + P" },
    { label: "Payment In", key: "Alt + I" },
    { label: "Payment Out", key: "Alt + O" },
    { label: "Sales Return", key: "Alt + C" },
    { label: "Purchase Return", key: "Alt + D" },
    { label: "Quotation", key: "Alt + Q" },
    { label: "Expense", key: "Alt + X" },
    { label: "Add Item", key: "Alt + M" },
    { label: "Party", key: "Alt + N" },
  ],
  toPages: [
    { label: "Dashboard", key: "Shift + S" },
    { label: "Parties", key: "Shift + P" },
    { label: "Inventory", key: "Shift + I" },
    { label: "Expense", key: "Shift + X" },
    { label: "Settings", key: "Shift + S" },
    { label: "Reports", key: "Shift + R" },
    { label: "Help & Support", key: "Shift + H" },
    { label: "Keyboard Shortcuts", key: "Shift + K" },
  ],
  // navigation: [
  //   { label: "Home", key: "Alt + S" },
  //   { label: "Parties", key: "Alt + P" },
  //   { label: "Inventory", key: "Alt + I" },
  //   { label: "Expense", key: "Alt + O" },
  //   { label: "Settings", key: "Alt + C" },
  //   { label: "Reports", key: "Alt + D" },
  //   { label: "Help & Support", key: "Alt + Q" },
  //   { label: "Keyboard Shortcuts", key: "Alt + X" },
  // ],
};

export { KeyboardShortCutsPopover };

import { useState } from "react";
import { CrossIcon } from "./icons";
import { IconButton } from "./ui/icon-button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { BodyMd, HeadingLg, HeadingMd } from "./ui/typography";

export function KeyboardShortcutsButton() {
  const [keyboardShortcutsOpen, setkeyboardShortcutsOpen] = useState(false);
  return (
    <Popover
      open={keyboardShortcutsOpen}
      onOpenChange={setkeyboardShortcutsOpen}
    >
      <Tooltip>
        <PopoverTrigger asChild>
          <TooltipTrigger asChild>
            <IconButton
              className="bg-transparent"
              intent="neutralSoft"
              label="Keyboard Shortcuts"
            >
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
                    fill="#65636D"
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
        className="w-fit sm:w-[400px] h-[87vh] bg-background overflow-y-auto scrollbar-none"
        sideOffset="4"
        align="end"
        alignOffset={-40}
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
                  fill="#65636D"
                  d="M2.5 17.5c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V5c0-.458.164-.85.49-1.177.326-.327.719-.49 1.177-.49h15c.459 0 .85.163 1.177.49.327.326.49.719.49 1.177v10.833c0 .459-.163.85-.49 1.177-.326.327-.718.49-1.177.49h-15zm0-1.667h15V5h-15v10.833zm4.583-1.666h5.834a.4.4 0 00.292-.125.4.4 0 000-.584.4.4 0 00-.292-.125H7.084a.4.4 0 00-.292.125.4.4 0 000 .584.4.4 0 00.292.125zM5 8.333c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zM5 11.667c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 005 10a.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.807.807 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 0015 10a.807.807 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24z"
                ></path>
              </g>
            </svg>
            <HeadingLg>Keyboard Shortcuts</HeadingLg>
          </div>
          <IconButton
            onClick={() => {
              setkeyboardShortcutsOpen(false);
            }}
            size="2"
            intent="ghost"
            label="keyboard close button"
          >
            <CrossIcon />
          </IconButton>
        </header>
        <div>
          <HeadingMd className="pb-2">For Adding Data</HeadingMd>
          <ul className="border-b-[1px] border-border pb-4 mb-4">
            {keyList.addingData.map(({ label, key }) => (
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-[var(--neutral-alpha-11)]">
                  {key}
                </BodyMd>
              </li>
            ))}
          </ul>
          <HeadingMd className="pb-2">For Going to Pages</HeadingMd>
          <ul className="border-b-[1px] border-border pb-4 mb-4">
            {keyList.toPages.map(({ label, key }) => (
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-[var(--neutral-alpha-11)]">
                  {key}
                </BodyMd>
              </li>
            ))}
          </ul>
          <HeadingMd className="pb-2">Navigation</HeadingMd>
          <ul>
            {keyList.navigation.map(({ label, key }) => (
              <li key={key} className="flex justify-between gap-x-2 px-2 py-2">
                <BodyMd>{label}</BodyMd>
                <BodyMd className="text-[var(--neutral-alpha-11)]">
                  {key}
                </BodyMd>
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}
const keyList = {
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
    { label: "Home", key: "Alt + S" },
    { label: "Parties", key: "Alt + P" },
    { label: "Inventory", key: "Alt + I" },
    { label: "Expense", key: "Alt + O" },
    { label: "Settings", key: "Alt + C" },
    { label: "Reports", key: "Alt + D" },
    { label: "Help & Support", key: "Alt + Q" },
    { label: "Keyboard Shortcuts", key: "Alt + X" },
  ],
  navigation: [
    { label: "Home", key: "Alt + S" },
    { label: "Parties", key: "Alt + P" },
    { label: "Inventory", key: "Alt + I" },
    { label: "Expense", key: "Alt + O" },
    { label: "Settings", key: "Alt + C" },
    { label: "Reports", key: "Alt + D" },
    { label: "Help & Support", key: "Alt + Q" },
    { label: "Keyboard Shortcuts", key: "Alt + X" },
  ],
};

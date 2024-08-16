import { ChevronDown, EyeIcon, PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { useAmountVisibility } from "../context/amount-visibility";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function DashboardPageActions() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  return (
    <PageActions className="flex-row sm:ml-0 md:ml-auto">
      <ToggleAmountVisibilityButton />
      {isPersonalFinance ? (
        <Fragment>
          <ButtonLink
            href="/sales-invoices/create-sales"
            size="2"
            intent="secondary"
            iconStart={PlusIcon}
          >
            Add Expense
          </ButtonLink>

          <ButtonLink
            href="/sales-invoices/create-sales"
            size="2"
            iconStart={PlusIcon}
          >
            Add Income
          </ButtonLink>
        </Fragment>
      ) : (
        <Fragment>
          <ButtonLink
            href="/sales-invoices/create-sales"
            size="2"
            iconStart={PlusIcon}
          >
            Add Sales
          </ButtonLink>
          <ButtonLink
            href="/sales-invoices/create-sales"
            intent="blue"
            size="2"
            iconStart={PlusIcon}
          >
            Add Purchase
          </ButtonLink>
        </Fragment>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="2" intent="outline" iconEnd={ChevronDown}>
            Add More
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {addMoreOptions.map(({ label, Icon }) => (
            <DropdownMenuItem key={label}>
              <DropdownMenuIcon>
                <Icon />
              </DropdownMenuIcon>
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </PageActions>
  );
}

function ToggleAmountVisibilityButton() {
  const { amountVisibility, toggleAmountVisibility } = useAmountVisibility();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton onClick={toggleAmountVisibility} intent="neutralOutline">
          {amountVisibility ? (
            <EyeIcon />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <mask
                id="mask0_7131_5300"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_7131_5300)">
                <path
                  fill="currentColor"
                  d="M10.117 5.55c.322.322.558.689.708 1.1.15.411.203.833.158 1.267a.565.565 0 01-.183.425.606.606 0 01-.433.175.579.579 0 01-.425-.175.579.579 0 01-.175-.425 1.624 1.624 0 00-.05-.834A1.72 1.72 0 009.3 6.4a1.891 1.891 0 00-.683-.433c-.267-.1-.55-.123-.85-.067a.566.566 0 01-.425-.183.607.607 0 01-.175-.434c0-.166.058-.308.175-.425a.579.579 0 01.425-.175 2.76 2.76 0 011.25.159c.41.15.777.386 1.1.708zM8 4c-.211 0-.417.008-.617.025s-.4.047-.6.092a.72.72 0 01-.508-.084.683.683 0 01-.308-.4.628.628 0 01.058-.516.575.575 0 01.408-.3c.256-.056.514-.095.775-.117.261-.022.525-.033.792-.033 1.522 0 2.914.4 4.175 1.2A7.863 7.863 0 0115.067 7.1a1.253 1.253 0 01.133.567c0 .1-.008.197-.025.291a1 1 0 01-.092.275c-.2.445-.447.861-.741 1.25-.295.39-.62.745-.975 1.067a.558.558 0 01-.467.15.609.609 0 01-.433-.267.736.736 0 01-.142-.508.685.685 0 01.225-.458c.267-.256.511-.534.733-.834.223-.3.417-.622.584-.966a6.515 6.515 0 00-2.409-2.675A6.363 6.363 0 008 4zm0 8.667a7.312 7.312 0 01-4.083-1.209A8.663 8.663 0 011 8.283a1.052 1.052 0 01-.125-.291 1.272 1.272 0 01-.042-.325c0-.112.011-.217.034-.317.022-.1.06-.2.116-.3.223-.445.48-.87.775-1.275a6.81 6.81 0 011.009-1.108l-1.384-1.4a.648.648 0 01-.175-.475.651.651 0 01.192-.459.632.632 0 01.467-.183c.189 0 .344.061.466.183l11.334 11.334a.652.652 0 01.191.458.62.62 0 01-.191.475.632.632 0 01-.467.183.632.632 0 01-.467-.183L10.4 12.3a7.94 7.94 0 01-2.4.367zM3.7 5.6a7.159 7.159 0 00-.883.95 6.01 6.01 0 00-.684 1.117 6.516 6.516 0 002.409 2.675A6.363 6.363 0 008 11.333c.222 0 .439-.014.65-.041.211-.028.428-.059.65-.092l-.6-.633a3.072 3.072 0 01-.35.075 2.368 2.368 0 01-.35.025 2.893 2.893 0 01-2.125-.875A2.893 2.893 0 015 7.667c0-.123.008-.24.025-.35.017-.112.042-.228.075-.35L3.7 5.6z"
                ></path>
              </g>
            </svg>
          )}
        </IconButton>
      </TooltipTrigger>
      <TooltipContent
        title={amountVisibility ? "Hide Amount" : "Show Amount"}
      />
    </Tooltip>
  );
}

export { DashboardPageActions };

const addMoreOptions = [
  {
    label: "Payment In",
    Icon: () => {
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
      );
    },
  },
  {
    label: "Payment Out",
    Icon: () => {
      return (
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
      );
    },
  },
  {
    label: "Sales Return",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="14"
          fill="none"
          viewBox="0 0 12 14"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M7.217 13.817c.377 0 .694-.128.95-.384L11.1 10.5H9.217l-2 2-5.884-5.9V1.833H6.1L8.76 4.5h1.896L7.066.9A1.384 1.384 0 006.1.5H1.333C.967.5.653.63.392.892A1.284 1.284 0 000 1.833V6.6c0 .189.036.367.108.533.073.167.17.311.292.434l5.867 5.866c.255.256.572.384.95.384zM3.708 4.208A.964.964 0 013 4.5a.964.964 0 01-.708-.292A.964.964 0 012 3.5c0-.278.097-.514.292-.708A.964.964 0 013 2.5c.278 0 .514.097.708.292.195.194.292.43.292.708a.964.964 0 01-.292.708z"
            clipRule="evenodd"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Purchase Return",
    Icon: () => {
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
      );
    },
  },
  {
    label: "Expense",
    Icon: () => {
      return (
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
      );
    },
  },
  {
    label: "Quotation",
    Icon: () => {
      return (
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
      );
    },
  },
  {
    label: "Income",
    Icon: () => {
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
            d="M9 9a1.929 1.929 0 01-1.417-.584A1.929 1.929 0 017 7c0-.556.194-1.028.583-1.417A1.929 1.929 0 019 5c.556 0 1.028.194 1.417.583.389.39.583.861.583 1.417 0 .555-.194 1.028-.583 1.416A1.929 1.929 0 019 9zm-5.333 2.333a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V3.666c0-.274.098-.51.293-.706a.963.963 0 01.707-.293h10.666c.275 0 .51.097.707.293a.963.963 0 01.293.707v6.666c0 .275-.098.51-.293.706a.963.963 0 01-.707.294H3.667zm1.666-1h7.334c0-.466.16-.86.483-1.183a1.61 1.61 0 011.183-.484V5.333a1.61 1.61 0 01-1.183-.483 1.61 1.61 0 01-.483-1.183H5.333c0 .466-.16.86-.483 1.183a1.61 1.61 0 01-1.183.483v3.333c.466 0 .86.162 1.183.484.322.322.483.716.483 1.183zm8 3H1.667a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V4.666h1v7.667h11.666v1z"
          ></path>
        </svg>
      );
    },
  },
];

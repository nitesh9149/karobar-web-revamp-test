import { cn } from "@/lib/utils";
import React from "react";

export function MenuIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={cn("w-6 h-6", className)}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
      />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2068_9806"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2068_9806)">
        <path
          fill="currentcolor"
          d="M7.333 8.667H4a.645.645 0 01-.475-.192A.645.645 0 013.333 8c0-.189.064-.347.192-.475A.645.645 0 014 7.333h3.333V4c0-.189.064-.347.192-.475A.645.645 0 018 3.333c.189 0 .347.064.475.192A.645.645 0 018.667 4v3.333H12c.189 0 .347.064.475.192a.645.645 0 01.192.475.645.645 0 01-.192.475.645.645 0 01-.475.192H8.667V12a.645.645 0 01-.192.475.645.645 0 01-.475.192.645.645 0 01-.475-.192.645.645 0 01-.192-.475V8.667z"
        ></path>
      </g>
    </svg>
  );
}

export function ImportIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2068_9813"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2068_9813)">
        <path
          fill="currentcolor"
          d="M7.333 9.883V12c0 .189.064.347.192.475a.645.645 0 00.475.192.645.645 0 00.475-.192.645.645 0 00.192-.475V9.883l.6.6a.665.665 0 00.225.15.564.564 0 00.25.042.695.695 0 00.458-.208.704.704 0 00.192-.467.611.611 0 00-.192-.467L8.467 7.8a.585.585 0 00-.217-.142.738.738 0 00-.25-.041.738.738 0 00-.25.041.585.585 0 00-.217.142L5.8 9.533a.61.61 0 00-.192.467.671.671 0 00.209.467.703.703 0 00.466.191.61.61 0 00.467-.191l.583-.584zM4 14.667c-.367 0-.68-.13-.942-.392a1.284 1.284 0 01-.391-.942V2.667c0-.367.13-.68.391-.942.261-.261.575-.392.942-.392h4.783a1.316 1.316 0 01.934.384L12.95 4.95a1.316 1.316 0 01.383.933v7.45c0 .367-.13.68-.391.942a1.284 1.284 0 01-.942.392H4zm4.667-9.334V2.667H4v10.666h8V6H9.333a.645.645 0 01-.475-.192.645.645 0 01-.191-.475z"
        ></path>
      </g>
    </svg>
  );
}

export function ChevronDown() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2094_8485"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2094_8485)">
        <path
          fill="currentcolor"
          d="M8 9.967a.738.738 0 01-.25-.042.585.585 0 01-.217-.142L4.467 6.717a.632.632 0 01-.184-.467c0-.189.062-.344.184-.467a.632.632 0 01.466-.183c.19 0 .345.061.467.183l2.6 2.6 2.6-2.6a.632.632 0 01.467-.183c.189 0 .344.061.466.183a.632.632 0 01.184.467.632.632 0 01-.184.467L8.467 9.783a.585.585 0 01-.217.142.738.738 0 01-.25.042z"
        ></path>
      </g>
    </svg>
  );
}

export function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <g>
        <mask
          id="mask0_2185_558"
          style={{ maskType: "alpha" }}
          width="16"
          height="16"
          x="0"
          y="0"
          maskUnits="userSpaceOnUse"
        >
          <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
        </mask>
        <g mask="url(#mask0_2185_558)">
          <path
            fill="#65636D"
            d="M8.4 8L5.8 5.4a.632.632 0 01-.184-.467c0-.189.061-.344.184-.466a.632.632 0 01.466-.184c.19 0 .345.061.467.184L9.8 7.533a.585.585 0 01.141.217.738.738 0 01.042.25.738.738 0 01-.042.25.585.585 0 01-.141.217l-3.067 3.066a.632.632 0 01-.467.184.632.632 0 01-.466-.184.632.632 0 01-.184-.466c0-.19.061-.345.184-.467L8.4 8z"
          ></path>
        </g>
      </g>
    </svg>
  );
}

export function FilterIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2094_8522"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2094_8522)">
        <path
          fill="currentcolor"
          d="M7.333 12a.645.645 0 01-.475-.192.645.645 0 01-.191-.475c0-.189.064-.347.191-.475a.645.645 0 01.475-.191h1.334c.189 0 .347.064.475.191a.645.645 0 01.191.475.645.645 0 01-.191.475.645.645 0 01-.475.192H7.333zM4.667 8.667a.645.645 0 01-.475-.192A.645.645 0 014 8c0-.189.064-.347.192-.475a.645.645 0 01.475-.192h6.666c.19 0 .348.064.475.192A.645.645 0 0112 8a.645.645 0 01-.192.475.645.645 0 01-.475.192H4.667zm-2-3.334a.645.645 0 01-.475-.191A.645.645 0 012 4.667c0-.19.064-.348.192-.475A.645.645 0 012.667 4h10.666c.19 0 .348.064.475.192a.645.645 0 01.192.475.645.645 0 01-.192.475.645.645 0 01-.475.191H2.667z"
        ></path>
      </g>
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.3226 13.3833C11.3996 14.0841 10.2484 14.5 9 14.5C5.96243 14.5 3.5 12.0376 3.5 9C3.5 5.96243 5.96243 3.5 9 3.5C12.0376 3.5 14.5 5.96243 14.5 9C14.5 10.2484 14.0841 11.3996 13.3833 12.3226L16.2803 15.2197C16.5732 15.5126 16.5732 15.9874 16.2803 16.2803C15.9874 16.5732 15.5126 16.5732 15.2197 16.2803L12.3226 13.3833ZM13 9C13 11.2091 11.2091 13 9 13C6.79086 13 5 11.2091 5 9C5 6.79086 6.79086 5 9 5C11.2091 5 13 6.79086 13 9Z"
        fill="#65636D"
      />
    </svg>
  );
}

export function DoubleChevronLeftIcon({ className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      className={className}
    >
      <mask
        id="mask0_2102_72750"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_2102_72750)">
        <path
          fill="currentcolor"
          d="M7.825 12l3.875 3.9c.183.183.279.413.287.688a.93.93 0 01-.287.712.948.948 0 01-.7.275.948.948 0 01-.7-.275l-4.6-4.6a.877.877 0 01-.213-.325A1.107 1.107 0 015.425 12c0-.133.02-.258.062-.375A.877.877 0 015.7 11.3l4.6-4.6a.977.977 0 01.687-.287.93.93 0 01.713.287.948.948 0 01.275.7.948.948 0 01-.275.7L7.825 12zm6.6 0l3.875 3.9c.183.183.279.413.287.688a.93.93 0 01-.287.712.948.948 0 01-.7.275.948.948 0 01-.7-.275l-4.6-4.6a.877.877 0 01-.213-.325 1.106 1.106 0 01-.062-.375c0-.133.02-.258.062-.375a.877.877 0 01.213-.325l4.6-4.6a.977.977 0 01.687-.287.93.93 0 01.713.287.948.948 0 01.275.7.948.948 0 01-.275.7L14.425 12z"
        ></path>
      </g>
    </svg>
  );
}

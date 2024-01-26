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

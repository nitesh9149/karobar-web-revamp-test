"use client";

import React, { useState } from "react";
import { SearchInput } from "./ui/input";
import { IconButton } from "./ui/icon-button";
import { FilterIcon } from "./icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Amount: High to Low",
    value: "amountHightToLow",
  },
  {
    label: "Amount: Low to High",
    value: "amountLowToHigh",
  },
  {
    label: "Name: A to Z",
    value: "nameAToZ",
  },
  {
    label: "Name: Z to A",
    value: "nameZToA",
  },
];

const paymentOptions = [
  {
    label: "All Payment",
    value: "all_payment",
  },
  {
    label: "To Recieve",
    value: "to_recieve",
  },
  {
    label: "To Give",
    value: "to_give",
  },
  {
    label: "Settled",
    value: "settled",
  },
];

const partTypes = [
  {
    label: "Customer",
    value: "customer",
  },
  {
    label: "Supplier",
    value: "supplier",
  },
];

export default function PartySearchWithFilter() {
  const [partType, setPartType] = useState(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState(undefined);
  const [selectedSortBy, setSelectedSortBy] = useState(sortByOptions[0].value);
  return (
    <div className="flex flex-col gap-y-3">
      <div className="flex  gap-2 mt-6">
        <SearchInput placeholder="Search parties..." />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton intent="neutralOutline" size="2" label="Filter">
              <FilterIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Sort By</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={selectedSortBy}
              onValueChange={setSelectedSortBy}
            >
              {sortByOptions.map(({ label, value }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex gap-2">
        {partTypes.map(({ label, value }) => (
          <Button
            key={value}
            intent={partType === value ? "primary" : "neutralAccent"}
            size="2"
            className="font-normal text-default-secondary"
            onClick={() =>
              setPartType((prevType) => (prevType === value ? null : value))
            }
          >
            <span>{label}</span>
            {partType === value && (
              <span aria-hidden>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 16 16"
                >
                  <mask
                    id="mask0_2094_33761"
                    style={{ maskType: "alpha" }}
                    width="16"
                    height="16"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2094_33761)">
                    <path
                      fill="#fff"
                      d="M8 8.933l-1.933 1.934a.632.632 0 01-.467.183.632.632 0 01-.467-.183.632.632 0 01-.183-.467c0-.189.061-.345.183-.467L7.067 8 5.133 6.083a.632.632 0 01-.183-.466c0-.19.061-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.467.183L8 7.083 9.917 5.15a.632.632 0 01.466-.183c.19 0 .345.06.467.183.133.133.2.292.2.475a.596.596 0 01-.2.458L8.917 8l1.933 1.933a.632.632 0 01.183.467.632.632 0 01-.183.467.65.65 0 01-.475.2.596.596 0 01-.458-.2L8 8.933z"
                    ></path>
                  </g>
                </svg>
              </span>
            )}
          </Button>
        ))}
        <div>
          <Select
            value={selectedPaymentType}
            onValueChange={setSelectedPaymentType}
          >
            <SelectTrigger>
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              {paymentOptions.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

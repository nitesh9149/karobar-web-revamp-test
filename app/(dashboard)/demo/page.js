"use client";
import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button, ButtonLink } from "@/components/ui/button";
import Link from "next/link";
import { BodySm } from "@/components/ui/typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const categories = [
  {
    label: "All Categories",
    value: "allCategories",
  },
  {
    label: "General",
    value: "general",
  },
  {
    label: "Mobile Phone",
    value: "mobilePhone",
  },
  {
    label: "Electronics",
    value: "electronics",
  },
  {
    label: "Desktop",
    value: "Desktop",
  },
];

export default function DemoPage() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(categories[0].value);
  const [category, setCategory] = useState(categories[0].value);
  return (
    <div>
      <Select
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={setValue}
      >
        <SelectTrigger>
          <SelectValue aria-label={value} placeholder="Category">
            {categories.find((category) => category.value === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {categories.map(({ label, value }) => (
            <SelectItem key={label} value={value}>
              {label}
            </SelectItem>
          ))}
          <SelectSeparator />
          <Link className="flex items-center gap-x-2 py-2" href="/">
            <span className="text-icon-active">
              <Icon />
            </span>
            <BodySm as="span" className="text-default">
              Manage Categories
            </BodySm>
          </Link>
        </SelectContent>
      </Select>
      <DropdownMenu>
        <DropdownMenuTrigger>
          {categories.find((c) => c.value === category)?.label || "Category"}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={category} onValueChange={setCategory}>
            {categories.map(({ label, value }) => (
              <DropdownMenuRadioItem key={value} value={value}>
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <span className="text-icon-active">
              <Icon />
            </span>
            <BodySm as="span" className="text-default">
              Manage Categories
            </BodySm>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div>
        <p>The Select value is {value}</p>
      </div>
    </div>
  );
}

function Icon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_3129_28963"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_3129_28963)">
        <path
          fill="currentColor"
          d="M4.95 6.317l2.483-4.05a.612.612 0 01.25-.242.699.699 0 01.634 0c.1.05.183.13.25.242l2.483 4.05a.675.675 0 01.017.683.65.65 0 01-.584.333H5.517a.649.649 0 01-.667-.667.67.67 0 01.1-.35zm6.717 8.35a2.893 2.893 0 01-2.125-.875 2.893 2.893 0 01-.875-2.125c0-.834.291-1.542.875-2.125a2.893 2.893 0 012.125-.875c.833 0 1.541.291 2.125.875.583.583.875 1.291.875 2.125 0 .833-.292 1.541-.875 2.125a2.893 2.893 0 01-2.125.875zm-9.667-1v-4c0-.19.064-.348.192-.475A.645.645 0 012.667 9h4c.189 0 .347.064.475.192a.645.645 0 01.191.475v4a.645.645 0 01-.191.475.645.645 0 01-.475.191h-4a.645.645 0 01-.475-.191.645.645 0 01-.192-.475zm9.667-.334a1.61 1.61 0 001.183-.483 1.61 1.61 0 00.483-1.183 1.61 1.61 0 00-.483-1.184A1.61 1.61 0 0011.667 10a1.61 1.61 0 00-1.184.483A1.61 1.61 0 0010 11.667c0 .466.161.86.483 1.183a1.61 1.61 0 001.184.483zM3.333 13H6v-2.667H3.333V13zM6.7 6h2.6L8 3.9 6.7 6z"
        ></path>
      </g>
    </svg>
  );
}

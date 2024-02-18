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
            <span className="text-icon-active">{/* <Icon /> */}</span>
            <BodySm as="span" className="text-default">
              Manage Categories
            </BodySm>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

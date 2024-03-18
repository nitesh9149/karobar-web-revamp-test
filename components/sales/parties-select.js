import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectJustifyBetween,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FormControl } from "../ui/form";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { BodySm } from "../ui/typography";

export const PartiesSelect = React.forwardRef(function PartiesSelect(
  {
    value,
    onChange,
    readOnly = false,
    placeholder = "Select a Party",
    ...props
  },
  ref
) {
  return (
    <Select
      disabled={readOnly}
      ref={ref}
      value={value}
      onValueChange={onChange}
    >
      <FormControl>
        <SelectTrigger intent="form" size="2" {...props}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {parties.map(({ value, label, amount, type }) => (
          <SelectItem key={value} value={value}>
            <SelectJustifyBetween>
              <div className="flex justify-start gap-2 items-center">
                <Image
                  src="/img/avatar.png"
                  alt={`avatar of ${label}`}
                  width={24}
                  height={24}
                  className="rounded-3"
                />
                <SelectItemText>{label}</SelectItemText>
              </div>
              <BodySm
                className={cn(
                  "text-primary-hover",
                  type === "debit" && "text-secondary-hover"
                )}
              >
                Rs. {amount}
              </BodySm>
            </SelectJustifyBetween>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});

export const parties = [
  {
    label: "Party1",
    amount: "12000",
    type: "credit",
    value: "party1",
  },
  {
    label: "Party2",
    amount: "2000",
    type: "debit",
    value: "party2",
  },
];

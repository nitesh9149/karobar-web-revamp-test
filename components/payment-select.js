import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectJustifyBetween,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { FormControl } from "./ui/form";
import { BodySm } from "./ui/typography";
import { Button } from "./ui/button";
import { PlusIcon } from "./icons";
import { cn } from "@/lib/utils";

export const PaymentSelect = ({ value, onChange, readOnly = false }) => {
  return (
    <>
      <Select disabled={readOnly} value={value} onValueChange={onChange}>
        <FormControl>
          <SelectTrigger intent="form" size="2">
            <SelectValue placeholder="Select Method" />
          </SelectTrigger>
        </FormControl>
        <SelectContent sameAsTriggerWidth>
          {paymentMethods.map(({ label, value, amount, type }) => (
            <SelectItem key={value} value={value}>
              <SelectJustifyBetween>
                <SelectItemText>{label}</SelectItemText>
                <BodySm
                  className={cn(
                    "text-primary-hover",
                    type === "debit" && "text-secondary-hover"
                  )}
                >
                  {amount}
                </BodySm>
              </SelectJustifyBetween>
            </SelectItem>
          ))}
          <SelectSeparator />
          <Button
            iconStart={PlusIcon}
            intent="ghost"
            size="2"
            className="text-14"
          >
            Add New Account
          </Button>
        </SelectContent>
      </Select>
    </>
  );
};

export const paymentMethods = [
  { label: "Cash", value: "cash", amount: "Rs. 120,000", type: "debit" },
  { label: "Wallet", value: "wallet", amount: "Rs. 1530", type: "credit" },
  { label: "Bank", value: "bank", amount: "Rs. 150", type: "debit" },
];

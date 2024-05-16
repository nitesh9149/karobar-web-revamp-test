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
import { cn, formatNumber } from "@/utils";

export const PaymentSelect = ({
  value,
  onChange,
  readOnly = false,
  paymentMethods,
}) => {
  return (
    <>
      <Select value={value} onValueChange={onChange}>
        <FormControl>
          <SelectTrigger intent="form" readOnly={readOnly} size="2">
            <SelectValue placeholder="Select Method" />
          </SelectTrigger>
        </FormControl>
        <SelectContent sameAsTriggerWidth>
          {paymentMethods?.map(({ idx, account_name, net_amount }) => (
            <SelectItem key={idx} value={idx}>
              <SelectJustifyBetween>
                <SelectItemText>{account_name}</SelectItemText>
                <BodySm
                  className={cn(
                    "text-primary-hover",
                    net_amount < 0 && "text-secondary-hover"
                  )}
                >
                  {formatNumber(Math.abs(net_amount))}
                </BodySm>
              </SelectJustifyBetween>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
};

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectJustifyBetween,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { FormControl } from "./ui/form";
import { BodySm } from "./ui/typography";
import { cn } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const PaymentSelect = React.forwardRef(
  ({ value, onChange, disabled, options = [] }, ref) => {
    const currencyFormatter = useCurrencyPositionFormatter();
    return (
      <>
        <Select ref={ref} value={value} onValueChange={onChange}>
          <FormControl>
            <SelectTrigger intent="transparent" disabled={disabled} size="2">
              <SelectValue placeholder="Select Method" />
            </SelectTrigger>
          </FormControl>
          <SelectContent sameAsTriggerWidth className="p-2 max-h-[200px]">
            {options?.length < 1 ? (
              <div className="text-14 text-default grid place-content-center">
                No Results Found.
              </div>
            ) : (
              options.map(({ idx, account_name, account_type, net_amount }) => (
                <SelectItem hideIcon key={idx} value={idx}>
                  <SelectJustifyBetween>
                    <span className="max-w-[70px] truncate">
                      <SelectItemText>
                        <span className="capitalize">
                          {account_type === "cash"
                            ? account_name.split(" ")[0]
                            : account_name}
                        </span>
                      </SelectItemText>
                    </span>
                    <BodySm
                      className={cn(
                        "text-primary-hover ml-auto max-w-[150px] truncate",
                        net_amount < 0 && "text-secondary-hover"
                      )}
                    >
                      {currencyFormatter(Math.abs(net_amount ?? 0))}
                    </BodySm>
                  </SelectJustifyBetween>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </>
    );
  }
);

PaymentSelect.displayName = "PaymentSelect";

export { PaymentSelect };

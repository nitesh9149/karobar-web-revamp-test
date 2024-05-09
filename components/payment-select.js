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
import { useQuery } from "@tanstack/react-query";
import { getBusinessAccounts } from "@/services/business";

const PaymentSelect = React.forwardRef(
  ({ value, onChange, readOnly = false, ...props }, ref) => {
    const { data: paymentMethods } = useQuery({
      queryKey: ["business", "accounts"],
      staleTime: Infinity,
      queryFn: getBusinessAccounts,
    });
    console.log({ props });

    return (
      <>
        <Select ref={ref} value={value} onValueChange={onChange}>
          <FormControl>
            <SelectTrigger intent="form" readOnly={readOnly} size="2">
              <SelectValue placeholder="Select Method" />
            </SelectTrigger>
          </FormControl>
          <SelectContent sameAsTriggerWidth>
            {paymentMethods?.results?.map(
              ({ idx, account_name, net_amount }) => (
                <SelectItem key={idx} value={idx}>
                  <SelectJustifyBetween>
                    <span className="max-w-[90px] truncate">
                      <SelectItemText>{account_name}</SelectItemText>
                    </span>
                    <BodySm
                      className={cn(
                        "text-primary-hover ml-auto",
                        net_amount < 0 && "text-secondary-hover"
                      )}
                    >
                      Rs. {Math.abs(net_amount)}
                    </BodySm>
                  </SelectJustifyBetween>
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </>
    );
  }
);

PaymentSelect.displayName = "PaymentSelect";

export { PaymentSelect };

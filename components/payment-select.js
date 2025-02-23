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
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";

const PaymentSelect = React.forwardRef(
  ({ value, onChange, disabled, options = [] }, ref) => {
    const { t } = useTranslation();
    const currencyFormatter = useCurrencyPositionFormatter();
    const isPermissionViewAccount = useStaffPermissionCheck("view_account");
    return (
      <>
        <Select ref={ref} value={value} onValueChange={onChange}>
          <FormControl>
            <SelectTrigger intent="transparent" disabled={disabled} size="2">
              <SelectValue placeholder={t("selectMethod")} />
            </SelectTrigger>
          </FormControl>
          <SelectContent sameAsTriggerWidth>
            {options?.length < 1 ? (
              <div className="text-14 text-default grid place-content-center">
                {t("noResultsFound")}
              </div>
            ) : (
              options.map(({ idx, account_name, account_type, net_amount }) => (
                <SelectItem hideIcon key={idx} value={idx}>
                  <SelectJustifyBetween>
                    <HoverCard>
                      <HoverCardTrigger className="inline-block max-w-[120px] truncate">
                        <SelectItemText>
                          {account_type === "cash"
                            ? account_name.split(" ")[0]
                            : account_name}
                        </SelectItemText>
                      </HoverCardTrigger>
                      <HoverCardContent>{account_name}</HoverCardContent>
                    </HoverCard>
                    {isPermissionViewAccount && (
                      <BodySm
                        className={cn(
                          "text-primary-hover ml-auto max-w-[150px] truncate",
                          net_amount < 0 && "text-secondary-hover",
                        )}
                      >
                        {currencyFormatter(Math.abs(net_amount ?? 0))}
                      </BodySm>
                    )}
                  </SelectJustifyBetween>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </>
    );
  },
);

PaymentSelect.displayName = "PaymentSelect";

export { PaymentSelect };

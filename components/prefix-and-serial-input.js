import React from "react";
import { FormControl } from "./ui/form";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemWithItemText,
  SelectLoader,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { cn, extractPrefixOptions } from "@/utils";
import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";

const PrefixAndSerialInput = React.forwardRef(
  (
    { disabled, value, onChange, type, error, placeholder, showSelect = true },
    ref
  ) => {
    const { transactionSettings } = useFeatureSetting(
      useShallow((state) => ({
        transactionSettings: state.transactionSettings,
      }))
    );

    const { data: serialNumber, isLoading } = useSerialNumbers({
      enabled: showSelect,
    });

    const prefixOptions = transactionSettings?.enableTransactionPrefixes
      ? extractPrefixOptions(serialNumber?.[type])
      : [];

    const handleSelectChange = (val) => {
      const findOption = prefixOptions?.find(({ prefix }) => prefix === val);
      onChange({
        ...findOption,
        serialNumber: Number(findOption.serialNumber) + 1,
      });
    };

    return (
      <div className="relative w-full">
        {showSelect && prefixOptions?.length > 1 && (
          <div className="absolute inset-y-0 left-0 flex items-center">
            <Select value={value?.prefix} onValueChange={handleSelectChange}>
              <SelectTrigger
                intent="transparent"
                endIconClassName="ml-1"
                className="w-24 border-l-0 border-y-0 rounded-r-none hover:bg-transparent"
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent
                align="start"
                className="max-w-28 break-all"
                sideOffset={4}
              >
                {isLoading ? (
                  <SelectLoader />
                ) : prefixOptions?.length < 1 ? (
                  <span>No results</span>
                ) : (
                  prefixOptions.map(({ prefix }) => {
                    return (
                      <SelectItem key={prefix} value={prefix}>
                        <SelectItemText className="break-all">
                          {prefix}
                        </SelectItemText>
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
          </div>
        )}
        {/* if prefixes are not enabled in settings and transaction has prefix, show them as uneditable text */}
        {!!prefixOptions?.length < 1 &&
          value?.prefix &&
          value?.prefix !== "None" && (
            <div
              aria-hidden
              className={cn(
                "text-14 py-2 text-icon-icon hover:text-icon-hover pointer-events-none absolute inset-y-0 ps-3 flex items-center",
                error && "text-icon-error"
              )}
            >
              <span className="max-w-[45px] truncate"> {value.prefix}</span>
            </div>
          )}
        <FormControl>
          <Input
            ref={ref}
            disabled={disabled}
            className={cn(
              showSelect && prefixOptions?.length > 1 && "pl-28",
              !!prefixOptions?.length < 1 &&
                value?.prefix &&
                value?.prefix !== "None" &&
                "pl-16"
            )}
            intent="transparent"
            value={value?.serialNumber}
            onChange={(e) => {
              const newValue = e.target.value.replace(/[^\d]/g, "");
              if (newValue?.length <= 120) {
                onChange({ ...value, serialNumber: newValue });
              }
            }}
          />
        </FormControl>
      </div>
    );
  }
);

PrefixAndSerialInput.displayName = PrefixAndSerialInput;

export { PrefixAndSerialInput };

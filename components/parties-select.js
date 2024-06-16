import React, { useState } from "react";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "./ui/typography";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { ButtonAsInput } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { usePartiesSelectList } from "@/query-mutations/parties";
import { PartiesComboBox } from "./sales/payment/parties-combobox";

export const PartiesSelect = React.forwardRef(function PartiesSelect(
  { readOnly = false, control },
  ref
) {
  const [open, setOpen] = useState(false);
  const { data } = usePartiesSelectList();

  return (
    <Popover ref={ref} open={open} onOpenChange={setOpen}>
      <FormField
        control={control}
        name="party"
        render={({ field }) => {
          return (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Party Name</FormLabel>
                {field.value && (
                  <AmountIndicator value={field.value?.balance} />
                )}
              </div>
              <PartiesComboBox value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          );
        }}
      />
    </Popover>
  );
});

const AmountIndicator = ({ value }) => {
  return (
    <BodySm
      className={cn("text-primary font-medium", value < 0 && "text-error")}
    >
      Rs. <span>{Math.abs(value)}</span>
    </BodySm>
  );
};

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

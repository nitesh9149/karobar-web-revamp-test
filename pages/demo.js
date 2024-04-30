import { CheckIcon, ChevronDown } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/utils";
import React, { useState } from "react";

export default function Demo() {
  const [currencyType, setCurrencyType] = useState(currencyTypes[0].value);
  const [currencyPopoverOpen, setCurrencyPopoverOpen] = useState(false);

  return (
    <Popover open={currencyPopoverOpen} onOpenChange={setCurrencyPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          intent="outline"
          size="2"
          role="combobox"
          iconEnd={ChevronDown}
          className="justify-between border-none text-default font-normal text-14 h-11 px-3 bg-background"
        >
          {currencyType}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[310px] p-0">
        <Command>
          <CommandInput placeholder="Search Country" autoComplete="off" />
          <CommandEmpty>Currency not found.</CommandEmpty>
          <CommandGroup>
            {currencyTypes.map(({ label, value, prefix }) => (
              <CommandItem
                key={value}
                value={label}
                onSelect={() => {
                  setCurrencyType(value);
                  setCurrencyPopoverOpen(false);
                }}
              >
                <span
                  aria-hidden
                  className={cn(
                    "mr-2",
                    value === currencyType ? "opacity-100" : "opacity-0"
                  )}
                >
                  <CheckIcon />
                </span>
                <span className="pr-2 font-bold text-default text-20">
                  {prefix}
                </span>
                {label}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const currencyTypes = [
  { label: "Nepalese Rupee (Rs)", value: "Rs", prefix: "रु" },
  { label: "Bangladeshi Taka (BDT)", value: "Bdt", prefix: "৳" },
  { label: "United States Dollar (USD)", value: "Usd", prefix: "$" },
  { label: "European Dollar (EURO)", value: "Euro", prefix: "€" },
];

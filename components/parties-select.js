import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectJustifyBetween,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "./ui/typography";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { FormControl } from "./ui/form";
import { ButtonAsInput } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "./ui/command";
import { useQuery } from "@tanstack/react-query";
import { getPartiesList } from "@/services/parties";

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
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: ["parties", "list"],
    staleTime: Infinity,
    queryFn: getPartiesList,
  });

  const displayValue = data?.results?.find(
    (party) => party.idx === value.idx
  )?.name;

  return (
    <Popover ref={ref} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput ref={ref} displayValue={displayValue}>
            {displayValue ?? "Select Party"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent sameAsTriggerWidth className="border border-border p-0">
        <Command>
          <CommandInput placeholder="Search Parties" />
          <CommandEmpty>No party found.</CommandEmpty>
          <CommandList>
            {data?.results?.map((party) => {
              const isSelected = party.idx === value;
              return (
                <CommandItem
                  key={party.idx}
                  onSelect={() => {
                    onChange(party.idx, party.balance);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  {/* {party.name} */}
                  <div className="flex justify-start gap-2 items-center">
                    <Image
                      src="/img/avatar.png"
                      alt={`avatar of ${party.name}`}
                      width={24}
                      height={24}
                      className="rounded-3"
                    />
                    {party.name}
                  </div>
                  <BodySm
                    className={cn(
                      "text-primary-hover ml-auto",
                      party.balance < 0 && "text-secondary-hover"
                    )}
                  >
                    Rs. {Math.abs(party.balance)}
                  </BodySm>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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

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
          const selectedParty = data?.results?.find(
            (party) => party.idx === field.value
          );
          return (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Party Name</FormLabel>
                {selectedParty && (
                  <AmountIndicator value={selectedParty?.balance} />
                )}
              </div>
              <PopoverTrigger asChild>
                <FormControl>
                  <ButtonAsInput
                    ref={ref}
                    intent="transparent"
                    displayValue={selectedParty?.name}
                  >
                    {selectedParty?.name ?? "Select Party"}
                  </ButtonAsInput>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent
                sameAsTriggerWidth
                className="border border-border p-0"
              >
                <Command>
                  <CommandInput placeholder="Search Parties" />
                  <CommandEmpty>No party found.</CommandEmpty>
                  <CommandList>
                    {data?.results?.map((party) => {
                      const isSelected = party.idx === field.value;
                      return (
                        <CommandItem
                          key={party.idx}
                          onSelect={() => {
                            field.onChange(party.idx);
                            setOpen(false);
                          }}
                        >
                          {/* <CommandItemIndicator isSelected={isSelected} /> */}
                          {/* {party.name} */}
                          <div className="flex justify-start gap-2 items-center">
                            <Image
                              src={party?.image || "/img/avatar.png"}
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

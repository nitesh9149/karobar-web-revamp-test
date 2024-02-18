import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../ui/select";
import { FormControl } from "../ui/form";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { BodySm } from "../ui/typography";
import Avatar from "../parties/avatar";
import { AvatarFallback, AvatarImage } from "../ui/avatar";

export const PartiesSelect = React.forwardRef(function PartiesSelect(
  { value, onChange, placeholder = "Select a Party", ...props },
  ref
) {
  return (
    <Select ref={ref} value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger
          {...props}
          className={cn(
            "h-11 hover:bg-secondary active:border-hover active:bg-secondary bg-background text-16 text-default",
            !value && "text-default-tertiary"
          )}
          intent="outline"
        >
          {parties.find((party) => party.value === value)?.label ||
            "Select a Party"}
        </SelectTrigger>
      </FormControl>
      <SelectContent className="p-0">
        {parties.map(({ value, label, amount, type }) => (
          <SelectItem key={value} value={value}>
            <div className="flex justify-start gap-2 items-center">
              {/* <Avatar className="w-6 h-6" size="2">
                <AvatarImage
                  src="/img/avatar.png"
                  alt={`avatar of ${value}`}
                ></AvatarImage>
                <AvatarFallback>NB</AvatarFallback>
              </Avatar> */}
              <Image
                src="/img/avatar.png"
                alt={`avatar of ${label}`}
                width={24}
                height={24}
                className="rounded-3"
              />
              <BodySm className="flex-grow text-default">{label}</BodySm>
              <BodySm
                className={cn(
                  "text-primary-hover",
                  type === "debit" && "text-secondary-hover"
                )}
              >
                Rs. {amount}
              </BodySm>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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

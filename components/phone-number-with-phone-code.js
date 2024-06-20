import { useSelectedCountry } from "@/context/country";
import { InputwithIcons } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { forwardRef, useState } from "react";
import Image from "next/image";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "./ui/command";
import { cn } from "@/utils";
import { REGION } from "@/config/region";

const PhoneNumberWithPhoneCode = forwardRef(
  ({ type = "number", startIconClassName, className, ...props }, ref) => {
    return (
      <InputwithIcons
        ref={ref}
        type={type}
        startIcon={<DialCodeWithCountry />}
        startIconClassName={cn("pointer-events-none", startIconClassName)}
        className={cn("pl-[87px]", className)}
        {...props}
      />
    );
  }
);

PhoneNumberWithPhoneCode.displayName = "PhoneNumberWithPhoneCode";

function DialCodeWithCountry() {
  const { country, setCountry } = useSelectedCountry();
  const [countryPopoverOpen, setCountryPopoverOpen] = useState(false);

  return (
    <Popover
      open={countryPopoverOpen}
      onOpenChange={(open) => {
        // Only show popover for more than one countries
        if (REGION.countries.length > 1) {
          setCountryPopoverOpen(open);
        }
      }}
    >
      <PopoverTrigger className="flex items-center gap-x-2 text-default text-16 font-normal">
        <figure className="relative w-4 h-4 flex items-center">
          <Image
            fill
            className="object-contain"
            alt={`${country.name} Flag`}
            src={country.flag}
          />
        </figure>
        <span>{country.dialCode}</span>
      </PopoverTrigger>

      <PopoverContent
        sideOffset={20}
        alignOffset={-20}
        align="start"
        className="w-[310px] border border-border p-0"
      >
        <Command>
          <CommandInput align="end" placeholder="Search Country" />
          <CommandEmpty>Country not found.</CommandEmpty>
          <CommandList>
            {REGION.countries.map((c) => {
              return (
                <CommandItem
                  key={c.name}
                  className="flex items-center gap-x-3"
                  value={c}
                  onSelect={() => {
                    setCountry(c);
                    setCountryPopoverOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={c.name === country.name} />
                  <figure className="relative w-4 h-4 flex items-center">
                    <Image
                      fill
                      className="object-contain"
                      alt={`${c.name} Flag`}
                      src={c.flag}
                    />
                  </figure>
                  {c.name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { PhoneNumberWithPhoneCode, DialCodeWithCountry };

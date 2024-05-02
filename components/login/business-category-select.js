import React, { forwardRef, useState } from "react";
import { FormControl } from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
} from "../ui/select";
import { useQuery } from "@tanstack/react-query";
import { getBusinessCategories } from "@/services/business";
import { PopoverContent, Popover, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { cn } from "@/utils";

const BusinessCategoryCombobox = React.forwardRef(
  ({ value, onChange }, ref) => {
    const [businessCategoryPopoverOpen, setBusinessCategoryPopoverOpen] =
      useState(false);

    const { data } = useQuery({
      queryKey: ["business-categories"],
      staleTime: Infinity,
      queryFn: getBusinessCategories,
    });

    return (
      <Popover
        open={businessCategoryPopoverOpen}
        onOpenChange={setBusinessCategoryPopoverOpen}
      >
        <PopoverTrigger asChild>
          <FormControl>
            <button
              ref={ref}
              className={cn(
                selectTriggerVariants({
                  intent: "form",
                  size: "2",
                  className: !value && "text-default-secondary",
                })
              )}
            >
              {value
                ? data?.find(({ idx }) => idx === value)?.title
                : "Select Category"}
              <span className="text-icon-icon hover:text-icon-hover ml-3 group-disabled:text-icon-disabled">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M3.3442 6.56859C3.54566 6.3537 3.88317 6.34282 4.09805 6.54427L7.99995 10.2023L11.9018 6.54427C12.1168 6.34282 12.4542 6.3537 12.6557 6.56859C12.8571 6.78348 12.8462 7.121 12.6314 7.32245L8.36472 11.3225C8.15957 11.5148 7.84034 11.5148 7.63518 11.3225L3.36852 7.32245C3.15363 7.121 3.14275 6.78348 3.3442 6.56859Z"
                    fill="currentcolor"
                  />
                </svg>
              </span>
            </button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent sameAsTriggerWidth className="border p-0 border-border">
          <Command
            filter={(value, search) => {
              if (value.includes(search.toLowerCase())) return 1;
              return 0;
            }}
          >
            <CommandInput placeholder="Search Category..." className="h-9" />
            <CommandEmpty>No category found.</CommandEmpty>
            <CommandList>
              {data?.map(({ title, idx }) => {
                return (
                  <CommandItem
                    key={idx}
                    onSelect={() => {
                      onChange(idx);
                      setBusinessCategoryPopoverOpen(false);
                    }}
                  >
                    {title}
                  </CommandItem>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  }
);

BusinessCategoryCombobox.displayName = "BusinessCategoryCombobox";

const BusinessCategorySelect = forwardRef(({ value, onChange }, ref) => {
  const { data } = useQuery({
    queryKey: ["business-categories"],
    staleTime: Infinity,
    queryFn: getBusinessCategories,
  });

  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger ref={ref} intent="form" size="2">
          <SelectValue placeholder="Select Category" />
        </SelectTrigger>
      </FormControl>
      <SelectContent open sameAsTriggerWidth>
        {data?.map(({ title, idx }) => (
          <SelectItemWithItemText key={idx} value={idx}>
            {title}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
});

BusinessCategorySelect.displayName = "BusinessCategorySelect";

export { BusinessCategorySelect, BusinessCategoryCombobox };

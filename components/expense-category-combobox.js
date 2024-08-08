import { useIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";
import { ButtonAsInput } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "./ui/command";
import { FormControl } from "./ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { forwardRef, useState } from "react";

const IncomeExpenseCategoryComboBox = forwardRef(function IncomeExpenseCategoryComboBox(
  { value, onChange, startIcon, type },
  ref
) {
  const [open, setOpen] = useState(false);
  const { data: expenseCategories } = useIncomeExpenseCategories({
    params: {
      page_size: "100000",
      type: type,
    },
  });
  const allExpenseCategories = expenseCategories?.pages.flatMap(
    (page) => page.results
  );
  const displayValue = allExpenseCategories?.find(
    (category) => category.idx === value
  )?.name;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            ref={ref}
            intent="transparent"
            startIcon={startIcon}
            displayValue={displayValue}
          >
            {displayValue ?? "Select Category"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="Search Category" />
          <CommandEmpty>No {type} category found.</CommandEmpty>
          <CommandList>
            {allExpenseCategories?.map((category) => (
              <CommandItem
                key={category.idx}
                value={category.name}
                onSelect={() => {
                  onChange(category.idx === category ? "" : category.idx);
                  setOpen(false);
                }}
              >
                <CommandItemIndicator isSelected={category.idx === value} />
                {category.name}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

export { IncomeExpenseCategoryComboBox };

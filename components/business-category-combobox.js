import { useBusinessCategories } from "@/features/business/queries-mutations";
import { ButtonAsInput } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "./ui/command";
import { FormControl, FormMessage } from "./ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { forwardRef, useState } from "react";
import { useTranslation } from "next-i18next";

const BusinessCategoryComboBox = forwardRef(function (
  { value, onChange, startIcon },
  ref,
) {
  const { t } = useTranslation();
  const { data } = useBusinessCategories();
  const [open, setOpen] = useState(false);
  const displayValue = data?.find((category) => category.idx === value)?.title;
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
            {displayValue ?? t("selectCategory")}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <FormMessage />
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder={t("searchBusinessCategory")} />
          <CommandEmpty>{t("noCategoryFound")}</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {data?.map((category) => (
                <CommandItem
                  key={category.idx}
                  value={category.title}
                  onSelect={() => {
                    onChange(category.idx === category ? "" : category.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={category.idx === value} />
                  {category.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

BusinessCategoryComboBox.displayName = "BusinessCategoryComboBox";

export { BusinessCategoryComboBox };

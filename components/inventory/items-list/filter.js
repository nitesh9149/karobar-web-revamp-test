import { ManageCategoryIcon } from "@/components/icons";
import { ButtonAsInput, ButtonLink } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

const SortByOptions = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <DropdownMenuRadioGroup
      value={value}
      onValueChange={(nextValue) => {
        onChange(nextValue);
        mixpanel.trackSortInventory(nextValue);
      }}
    >
      {sortByOptions.map(({ label, value }) => (
        <DropdownMenuRadioItem key={label} value={value}>
          {t(label)}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
};

const CategorySelect = ({
  value,
  onChange,
  placeholder,
  intent = "transparent",
  className,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data: categories } = useAllInventoryCategories();
  const displayValue = categories?.find((option) => option.idx === value)?.name;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <ButtonAsInput
          size="slim"
          intent={intent}
          displayValue={displayValue || value === "all"}
          containerClassname="truncate"
          className={cn("max-w-[150px] hover:bg-transparent", className)}
        >
          {value === "all"
            ? t("allCategories")
            : displayValue || t(placeholder)}
        </ButtonAsInput>
      </PopoverTrigger>
      <PopoverContent
        sameAsTriggerWidth
        align="start"
        className="border bg-background border-border p-0 min-w-[250px]"
      >
        <Command>
          <CommandInput placeholder={t("searchCategory")} />
          <CommandEmpty>{t("noCategoryFound")}</CommandEmpty>
          <CommandList>
            <CommandItem
              value="all"
              onSelect={() => {
                onChange(value === "all" ? "" : "all");
                setOpen(false);
              }}
            >
              <CommandItemIndicator isSelected={value === "all"} />
              <span className="break-all">{t("allCategories")}</span>
            </CommandItem>
            {categories?.map((option) => {
              const isSelected = option.idx === value;
              return (
                <CommandItem
                  key={option.idx}
                  value={option.name}
                  onSelect={() => {
                    setOpen(false);
                    onChange(isSelected ? "" : option.idx);
                    mixpanel.trackFilterInventoryByCategory();
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  <span className="break-all">{option?.name}</span>
                </CommandItem>
              );
            })}
          </CommandList>
          {!isCurrentBusinessArchived() && (
            <div className="h-px w-[90%] mx-auto bg-surface-separator" />
          )}
        </Command>

        {!isCurrentBusinessArchived() && (
          <div className="px-3 pb-3">
            <ButtonLink
              iconStart={ManageCategoryIcon}
              intent="outline"
              href="/settings/feature-settings/inventory/categories"
              size="2"
              className="w-full border-transparent"
            >
              {t("manageCategory")}
            </ButtonLink>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

const StockSelect = ({ value, onChange, intent = "fill" }) => {
  const { t } = useTranslation();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent={intent} className="flex-shrink-0">
        <SelectValue placeholder={t("stock")}>
          {t(stockOptions.find((option) => option.value === value)?.label)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {stockOptions.map(({ label, value }) => (
          <SelectItem key={label} value={value}>
            {t(label)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const TypeFilter = ({ value, onChange, intent = "fill" }) => {
  const { t } = useTranslation();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent={intent} className="flex-shrink-0">
        <SelectValue placeholder={t("type")} />
      </SelectTrigger>
      <SelectContent>
        {typeOptions.map(({ label, value }) => (
          <SelectItemWithItemText key={value} value={value}>
            {t(label)}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
};

const categories = [
  {
    label: "All Categories",
    value: "allCategories",
  },
  {
    label: "General",
    value: "general",
  },
  {
    label: "Mobile Phone",
    value: "mobilePhone",
  },
  {
    label: "Electronics",
    value: "electronics",
  },
  {
    label: "Desktop",
    value: "Desktop",
  },
];

const stockOptions = [
  {
    label: "allStock",
    value: "all",
  },
  {
    label: "inStock",
    value: "in_stock",
  },
  {
    label: "lowStock",
    value: "low_stock",
  },
  {
    label: "outOfStock",
    value: "out_stock",
  },
];

const typeOptions = [
  {
    label: "allItems",
    value: "all",
  },
  {
    label: "product",
    value: "product",
  },
  {
    label: "service",
    value: "service",
  },
];

const sortByOptions = [
  {
    label: "latest",
    value: "-created_on",
  },
  {
    label: "quantityHighToLow",
    value: "-net_quantity__quantity",
  },
  {
    label: "quantityLowToHigh",
    value: "net_quantity__quantity",
  },
  {
    label: "nameAToZ",
    value: "name",
  },
  {
    label: "nameZToA",
    value: "-name",
  },
];

export {
  SortByOptions,
  CategorySelect,
  StockSelect,
  TypeFilter,
  categories,
  stockOptions,
  typeOptions,
  sortByOptions,
};

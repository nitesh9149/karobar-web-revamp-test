import { ManageCategoryIcon } from "@/components/icons";
import { ButtonAsInput, ButtonLink } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
  CommandSeparator,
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
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { cn } from "@/utils";
import { Fragment, useState } from "react";

const SortByOptions = ({ value, onChange }) => {
  return (
    <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
      {sortByOptions.map(({ label, value }) => (
        <DropdownMenuRadioItem key={label} value={value}>
          {label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
};

// const CategorySelect = ({ value, onChange, intent = "fill" }) => {
//   const { data: categoriesList } = useAllInventoryCategories();
//   return (
//     <Select value={value} onValueChange={onChange}>
//       <SelectTrigger intent={intent} className="flex-shrink-0">
//         <SelectValue aria-label={value} placeholder="Category">
//           {value === "all"
//             ? "All Categories"
//             : categoriesList?.find((c) => c.idx === value)?.name}
//         </SelectValue>
//       </SelectTrigger>
//       <SelectContent className="min-w-[230px]">
//         <SelectItem value="all">All Categories</SelectItem>
//         {categoriesList?.map(({ idx, name }) => (
//           <SelectItem key={idx} value={idx}>
//             {name}
//           </SelectItem>
//         ))}
//         {/* <SelectSeparator />
//         <Link className="flex items-center gap-x-2 py-2" href="/">
//           <span className="text-icon-active">
//             <ManageCategoryIcon />
//           </span>
//           <BodySm as="span" className="font-medium text-14 text-default">
//             Manage Categories
//           </BodySm>
//         </Link> */}
//       </SelectContent>
//     </Select>
//   );
// };

const CategorySelect = ({
  value,
  onChange,
  placeholder,
  intent = "transparent",
  className,
}) => {
  const { data: categories } = useAllInventoryCategories();
  const [open, setOpen] = useState(false);
  const displayValue = categories?.find((option) => option.idx === value)?.name;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <ButtonAsInput
          intent={intent}
          displayValue={displayValue || value === "all"}
          size="slim"
          containerClassname="truncate"
          className={cn("max-w-[150px] hover:bg-transparent", className)}
        >
          {value === "all" ? "All Categories" : displayValue || placeholder}
        </ButtonAsInput>
      </PopoverTrigger>
      <PopoverContent
        sameAsTriggerWidth
        align="start"
        className="border bg-background border-border p-0 min-w-[250px]"
      >
        <Command>
          <CommandInput placeholder="Search Category" />
          <CommandEmpty>No category found.</CommandEmpty>
          <CommandList>
            <CommandItem
              value="all"
              onSelect={() => {
                onChange(value === "all" ? "" : "all");
                setOpen(false);
              }}
            >
              <CommandItemIndicator isSelected={value === "all"} />
              <span className="break-all">All Categories</span>
            </CommandItem>
            {categories?.map((option) => {
              const isSelected = option.idx === value;
              return (
                <CommandItem
                  key={option.idx}
                  value={option.name}
                  onSelect={() => {
                    onChange(isSelected ? "" : option.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  <span className="break-all">{option?.name}</span>
                </CommandItem>
              );
            })}
          </CommandList>
          <div className="h-px w-[90%] mx-auto bg-surface-separator" />
        </Command>
        <div className="px-3 pb-3">
          <ButtonLink
            iconStart={ManageCategoryIcon}
            intent="outline"
            href="/settings/feature-settings/inventory/categories"
            size="2"
            className="w-full border-transparent"
          >
            Manage Category
          </ButtonLink>
        </div>
      </PopoverContent>
    </Popover>
  );
};

const StockSelect = ({ value, onChange, intent = "fill" }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent={intent} className="flex-shrink-0">
        <SelectValue placeholder="Stock">
          {stockOptions.find((option) => option.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {stockOptions.map(({ label, value }) => (
          <SelectItem key={label} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const TypeFilter = ({ value, onChange, intent = "fill" }) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent={intent} className="flex-shrink-0">
        <SelectValue placeholder="Type" />
      </SelectTrigger>
      <SelectContent>
        {typeOptions.map(({ label, value }) => (
          <SelectItemWithItemText key={value} value={value}>
            {label}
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
    label: "All Stock",
    value: "all",
  },
  {
    label: "In Stock",
    value: "in_stock",
  },
  {
    label: "Low Stock",
    value: "low_stock",
  },
  {
    label: "Out of Stock",
    value: "out_stock",
  },
];

const typeOptions = [
  {
    label: "All Items",
    value: "all",
  },
  {
    label: "Product",
    value: "product",
  },
  {
    label: "Service",
    value: "service",
  },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "-created_on",
  },
  {
    label: "Quantity: High to Low",
    value: "-net_quantity__quantity",
  },
  {
    label: "Quantity: Low to High",
    value: "net_quantity__quantity",
  },
  {
    label: "Name: A to Z",
    value: "name",
  },
  {
    label: "Name: Z to A",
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

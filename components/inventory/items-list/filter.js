import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { findLabelByValue } from "@/utils";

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

const CategorySelect = ({ value, onChange, intent = "fill" }) => {
  const { data: categoriesList } = useAllInventoryCategories();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger intent={intent} className="flex-shrink-0">
        <SelectValue aria-label={value} placeholder="Category">
          {value === "all"
            ? "All Categories"
            : categoriesList?.find((c) => c.idx === value)?.name}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[230px]">
        <SelectItem value="all">All Categories</SelectItem>
        {categoriesList?.map(({ idx, name }) => (
          <SelectItem key={idx} value={idx}>
            {name}
          </SelectItem>
        ))}
        {/* <SelectSeparator />
        <Link className="flex items-center gap-x-2 py-2" href="/">
          <span className="text-icon-active">
            <ManageCategoryIcon />
          </span>
          <BodySm as="span" className="font-medium text-14 text-default">
            Manage Categories
          </BodySm>
        </Link> */}
      </SelectContent>
    </Select>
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
    label: "Services",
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

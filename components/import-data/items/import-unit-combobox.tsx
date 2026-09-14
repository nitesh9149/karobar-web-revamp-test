import { forwardRef, useState } from "react";
import { ButtonAsInput } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";
import { FormControl } from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAllInventoryUnits } from "@/query-mutations/inventory";
import { useTranslation } from "@/lib/next-i18next";

type Unit = { idx: string; name: string; short: string };

type ImportUnitComboboxProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

const matchesUnit = (unit: Unit, value: string) => {
  const normalizedValue = value?.toString().trim().toLowerCase();
  return (
    !!normalizedValue &&
    (unit.short?.toLowerCase() === normalizedValue ||
      unit.name?.toLowerCase() === normalizedValue)
  );
};

// imported units are plain text from the sheet, so the value is the unit's
// short name instead of its idx
const ImportUnitCombobox = forwardRef<
  HTMLButtonElement,
  ImportUnitComboboxProps
>(function ImportUnitCombobox({ value, onChange, placeholder }, ref) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data: units } = useAllInventoryUnits();

  const selectedUnit = (units as Unit[] | undefined)?.find((unit) =>
    matchesUnit(unit, value),
  );
  const displayValue = selectedUnit
    ? `${selectedUnit.name} (${selectedUnit.short})`
    : value;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            ref={ref}
            intent="transparent"
            displayValue={displayValue}
            containerClassname="max-w-10/11 truncate"
          >
            {displayValue || t(placeholder)}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder={t("searchUnits")} />
          <CommandEmpty>{t("notUnitFound")}</CommandEmpty>
          <CommandList>
            {(units as Unit[] | undefined)?.map((unit) => {
              const isSelected = unit.idx === selectedUnit?.idx;
              return (
                <CommandItem
                  key={unit.idx}
                  value={unit.name}
                  onSelect={() => {
                    onChange(isSelected ? "" : unit.short);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  <span className="break-all">
                    {unit.name} ({unit.short})
                  </span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

export { ImportUnitCombobox };

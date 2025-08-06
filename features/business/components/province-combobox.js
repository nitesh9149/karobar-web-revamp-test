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
import { useUserCountry } from "@/hooks/use-user-country";
import { getProvinces } from "@/services/country";
import { useQuery } from "@tanstack/react-query";
import React, { forwardRef, useState } from "react";
import { useTranslation } from "next-i18next";

const ProvinceComboBox = forwardRef(function (
  { triggerIntent, value, onChange },
  ref,
) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["province", "list", country.code],
    staleTime: Infinity,
    queryFn: getProvinces({ country: country.code }),
  });

  const displayValue = data?.find(
    (province) => province.idx === value,
  )?.english_name;

  const province = t(country.provinceTerm);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            ref={ref}
            intent={triggerIntent}
            displayValue={displayValue}
          >
            {displayValue ?? t("selectFill", { text: t("province") })}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="search" />
          <CommandEmpty>
            {t("noFoundFill", { term: t("province") })}.
          </CommandEmpty>
          <CommandList>
            {data?.map((province) => {
              const isSelected = province.idx === value;
              return (
                <CommandItem
                  key={province.idx}
                  // we are using english_name as a value over here, so options are filtered
                  // on the basis of english_name rather than on idx
                  value={province.english_name}
                  onSelect={() => {
                    onChange(isSelected ? "" : province.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  {province.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

ProvinceComboBox.displayName = "ProvinceComboBox";

export { ProvinceComboBox };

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
import { useToast } from "@/hooks/use-toast";
import { useUserCountry } from "@/hooks/use-user-country";
import { getDistricts } from "@/services/country";
import { useQuery } from "@tanstack/react-query";
import React, { forwardRef, useState } from "react";
import { useTranslation } from "next-i18next";

const DistrictComboBox = forwardRef(function (
  { province, value, triggerIntent, onChange },
  ref,
) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const country = useUserCountry();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["district", "list", province, country.code],
    staleTime: Infinity,
    queryFn: getDistricts({
      country: country.code,
      province,
    }),
    enabled: !!province,
  });

  const displayValue = data?.find(
    (district) => district.idx === value,
  )?.english_name;

  const translatedDistrictTerm = t(country.districtTerm);
  return (
    <Popover
      open={open}
      onOpenChange={(open) => {
        if (province) {
          setOpen(open);
        } else {
          toast({
            intent: "destructiveOutline",
            title: t("pleaseSelectFirstFill", {
              text: t(country.provinceTerm),
            }),
          });
        }
      }}
    >
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            ref={ref}
            intent={triggerIntent}
            displayValue={displayValue}
          >
            {displayValue ?? t("selectFill", { text: translatedDistrictTerm })}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder={t("search")} />
          <CommandEmpty>
            {t("noFoundFill", { term: translatedDistrictTerm })}.
          </CommandEmpty>
          <CommandList>
            {data?.map((district) => {
              const isSelectedDistrict = value === district.idx;
              return (
                <CommandItem
                  key={district.idx}
                  value={district.english_name}
                  onSelect={() => {
                    onChange(isSelectedDistrict ? "" : district.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelectedDistrict} />
                  {district.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

DistrictComboBox.displayName = "DistrictComboBox";

export { DistrictComboBox };

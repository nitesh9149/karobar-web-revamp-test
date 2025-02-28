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
import { getMunicipalities } from "@/services/country";
import { useQuery } from "@tanstack/react-query";
import React, { forwardRef, useState } from "react";
import { useTranslation } from "next-i18next";

const MunicipalityComboBox = forwardRef(function (
  { triggerIntent, district, value, onChange },
  ref,
) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["municipality", "list", district],
    staleTime: Infinity,
    queryFn: getMunicipalities({ district }),
    enabled: !!district,
  });

  const displayValue = data?.find(
    (municipality) => municipality.idx === value,
  )?.english_name;

  const municipality = t("municipality");

  return (
    <Popover
      open={open}
      onOpenChange={(open) => {
        if (district) {
          setOpen(open);
        } else {
          toast({
            title: t("pleaseSelectFirstFill", { text: municipality }),
            intent: "destructiveOutline",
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
            {displayValue ?? t("selectFill", { text: municipality })}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder={t("searchFill", { text: municipality })} />
          <CommandEmpty>{t("noMunicipalityFound")}</CommandEmpty>
          <CommandList>
            {data?.map((municipality) => {
              const isSelectedMunicipality = municipality.idx === value;
              return (
                <CommandItem
                  key={municipality.idx}
                  value={municipality.english_name}
                  onSelect={() => {
                    setOpen(false);
                    onChange(isSelectedMunicipality ? "" : municipality.idx);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelectedMunicipality} />
                  {municipality.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

MunicipalityComboBox.displayName = "MunicipalityComboBox";

export { MunicipalityComboBox };

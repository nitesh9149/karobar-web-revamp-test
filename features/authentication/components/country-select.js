import React, { forwardRef } from "react";
import { FormControl } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { region } from "@/config/region";

const CountrySelect = forwardRef(({ value, onChange }, ref) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger ref={ref} intent="form" size="2">
          <SelectValue placeholder="Select Country" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {region.countries.map(({ name, code }) => (
          <SelectItemWithItemText key={code} value={code}>
            {name}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
});

CountrySelect.displayName = "CountySelect";

export { CountrySelect };

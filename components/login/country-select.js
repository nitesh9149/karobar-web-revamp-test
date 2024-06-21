import React, { forwardRef } from "react";
import { FormControl } from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useQuery } from "@tanstack/react-query";
import { getCountriesList } from "@/services/country";

function useCountryList() {
  return useQuery({
    queryKey: ["country", "list"],
    staleTime: Infinity,
    queryFn: getCountriesList,
  });
}

const CountrySelect = forwardRef(({ value, onChange }, ref) => {
  const { data } = useCountryList();

  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger ref={ref} intent="form" size="2">
          <SelectValue placeholder="Select Country" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {data?.map(({ name, idx }) => (
          <SelectItemWithItemText key={idx} value={idx}>
            {name}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
});

CountrySelect.displayName = "CountySelect";

export { CountrySelect, useCountryList };

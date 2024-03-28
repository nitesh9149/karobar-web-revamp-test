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
import { getBusinessCategories } from "@/services/business";

const BusinessCategorySelect = forwardRef(({ value, onChange }, ref) => {
  const { data } = useQuery({
    queryKey: ["business-categories"],
    staleTime: Infinity,
    queryFn: getBusinessCategories,
  });

  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger ref={ref} intent="form" size="2">
          <SelectValue placeholder="Select Category" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {data?.map(({ title, idx }) => (
          <SelectItemWithItemText key={idx} value={idx}>
            {title}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
});

BusinessCategorySelect.displayName = "BusinessCategorySelect";

export { BusinessCategorySelect };

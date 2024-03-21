import React, { forwardRef } from "react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";

const BusinessCategorySelect = forwardRef(({ value, onChange }, ref) => {
  const { data } = useQuery({
    queryKey: ["business-categories"],
    staleTime: Infinity,
    queryFn: async function () {
      const response = await authAxios.get("/business/categories/");
      return response.data;
    },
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

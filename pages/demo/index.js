import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { debounce } from "@/utils";
import React, { useCallback, useMemo, useState } from "react";

const types = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

export default function DemoPage() {
  const delay = 100;
  const [value, setValue] = useState(types[0].value);

  console.log("rendering...");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  // const debouncedHandler = useCallback(
  //   debounce(() => {
  //     console.log("making an api call");
  //   }),
  //   []
  // );

  const debouncedHandler = useCallback(
    debounce(() => {
      console.log("making an api call");
    }),
    []
  );

  return (
    <Page>
      <ButtonRadioGroup
        value={value}
        onValueChange={(newValue) => {
          setValue(newValue);
          debouncedHandler();
        }}
      >
        {types.map((type) => {
          const selected = type.value === value;
          return (
            <ButtonRadioItem
              key={type.value}
              value={type.value}
              intent={selected ? "primary" : "secondary"}
            >
              {type.label}
            </ButtonRadioItem>
          );
        })}
      </ButtonRadioGroup>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);

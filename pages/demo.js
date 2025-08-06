import { PositiveDecimalInput } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useState } from "react";

export default function DemoPage() {
  const [value, setValue] = useState("");
  return (
    <Page>
      <PositiveDecimalInput
        value={value}
        onChange={setValue}
        placeholder="Enter an amount"
      />
    </Page>
  );
}

ProtectedLayoutWrapper(DemoPage);

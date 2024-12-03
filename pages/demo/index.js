import React, { useState } from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Input } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { debounce } from "lodash";

const debouncedHandler = debounce((value) => {
  console.log("value", value);
}, 1000);

export default function DemoPage() {
  const [firstName, setFirstName] = useState("");

  function handleFirstNameChange(e) {
    setFirstName(e.target.value);
    debouncedHandler(e.target.value);
  }

  return (
    <Page>
      <Input
        value={firstName}
        onChange={handleFirstNameChange}
        placeholder="Enter you first name..."
      />
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);

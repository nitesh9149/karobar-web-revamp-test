import React from "react";
import { AccountSetup } from "@/components/login/account-setup";

export default function AccountSetupPage() {
  return (
    <div className="h-full flex items-center justify-center bg-secondary overflow-y-auto scrollbar-thin">
      <AccountSetup />
    </div>
  );
}

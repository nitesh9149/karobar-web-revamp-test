import * as React from "react";
import { AccountSetup } from "@/components/login/account-setup";
import { OtpVerification } from "@/components/login/otp-verification";

export const dynamic = "force-dynamic";

export default function DemoPage() {
  const showAccountSetUp = Math.random() > 0.5;
  return (
    <div className="h-full flex items-center justify-center">
      {showAccountSetUp ? <AccountSetup /> : <OtpVerification />}
    </div>
  );
}

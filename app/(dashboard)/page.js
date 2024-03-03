import { AccountSetup } from "@/components/login/account-setup";
import { OtpVerification } from "@/components/login/otp-verification";

export default function DashboardPage() {
  return (
    <div className="flex gap-3">
      <AccountSetup />
      <OtpVerification />
    </div>
  );
}

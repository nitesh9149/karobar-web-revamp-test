import { AccountSetup } from "@/components/login/account-setup";
import { OtpVerification } from "@/components/login/otp-verification";
import { Page } from "@/components/ui/page";

export default async function DashboardPage() {
  return (
    <Page className="flex flex-col gap-3">
      <div>
        <AccountSetup />
      </div>
      <div>
        <OtpVerification />
      </div>
    </Page>
  );
}

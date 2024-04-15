import { AccountSetup } from "@/components/login/account-setup";

export const metadata = {
  title: "Account Setup",
};

export default function AccountSetupPage() {
  return (
    <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
      <AccountSetup />
    </div>
  );
}

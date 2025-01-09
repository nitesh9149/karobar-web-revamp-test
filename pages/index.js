import { Page, PageActions } from "@/components/ui/page";
import { useUserStore } from "@/stores/user";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessStore } from "@/stores/business";
import { BodySm, HeadingXl } from "@/components/ui/typography";
import { DashboardQuickStats } from "@/features/dashboard/components/dashboard-quick-stats";
import { UpcomingReminders } from "@/features/dashboard/components/upcoming-reminders";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { CashFlowSection } from "@/features/dashboard/components/cash-flow-section";
import { TotalBalanceSection } from "@/features/dashboard/components/total-balance-section";
import { PersonalCallOutCardSlider } from "@/features/dashboard/components/personal-call-out-card-slider";
import { NextSeo } from "next-seo";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { Label } from "@/components/ui/label";
import * as SwitchPrimitives from "@radix-ui/react-switch";
import { EyeIcon } from "@/components/icons";
import { useShallow } from "zustand/react/shallow";

function DashboardPage() {
  const router = useRouter();

  const privacyMode = useUserStore(
    (state) => state.user.meta.userSettings.privacyMode
  );

  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  const isPermissionViewHomepageStats = useStaffPermissionCheck(
    "view_homepage_stats"
  );

  const isPermissionViewTransactionReports = useStaffPermissionCheck(
    "view_transaction_reports"
  );

  useEffect(() => {
    if (router.query.profile) {
      router.replace("/");
    }
  }, [router]);

  return (
    <Page>
      <NextSeo title="Dashboard" />

      <div className="gap-3 pb-6 flex md:flex-row flex-col md:items-center">
        <DashboardGreeting />
        <PageActions className="flex-row sm:ml-0 md:ml-auto">
          {isPermissionViewHomepageStats && privacyMode && (
            <TogglePrivacyMode />
          )}
          <DashboardQuickActions />
        </PageActions>
      </div>

      {isPermissionViewHomepageStats && <DashboardQuickStats />}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-6">
        <div className="space-y-6">
          {isPermissionViewHomepageStats && <CashFlowSection />}
          {isPermissionViewTransactionReports && <RecentTransactions />}
        </div>
        <div className="space-y-6">
          {isPermissionViewHomepageStats && <TotalBalanceSection />}
          {!isPersonalFinance && <PersonalCallOutCardSlider />}
          <UpcomingReminders />
        </div>
      </div>
    </Page>
  );
}

function DashboardGreeting() {
  const userFullname = useUserStore((state) => state.user.fullName);
  return <HeadingXl>Welcome {userFullname}</HeadingXl>;
}

function TogglePrivacyMode() {
  const { privacyMode, updateUserPreferences } = useUserStore(
    useShallow((state) => ({
      privacyMode: state.preferences.privacyMode,
      updateUserPreferences: state.updateUserPreferences,
    }))
  );

  const Icon = privacyMode ? EyeSlashIcon : EyeIcon;
  return (
    <div className="border border-soft h-9 rounded-4 py-2.5 px-3 flex gap-x-3 items-center">
      <Label htmlFor="privacyMode" className="flex items-center gap-x-2">
        <Icon className="text-icon-icon" />
        <BodySm as="span" className="font-medium text-default">
          Privacy Mode
        </BodySm>
      </Label>
      <SwitchPrimitives.Root
        id="privacyMode"
        checked={privacyMode}
        onCheckedChange={(checked) =>
          updateUserPreferences({ privacyMode: checked })
        }
        className="peer inline-flex h-4 w-[26px] shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-soft disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-fill-primary data-[state=unchecked]:bg-surface-active"
      >
        <SwitchPrimitives.Thumb className="pointer-events-none block h-3.5 w-3.5 rounded-full bg-white ring-0 transition-transform data-[state=checked]:translate-x-2 data-[state=unchecked]:translate-x-0" />
      </SwitchPrimitives.Root>
    </div>
  );
}

DashboardLayoutWrapper(DashboardPage);
export default DashboardPage;

const EyeSlashIcon = ({ className = "" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="13"
    fill="none"
    viewBox="0 0 16 13"
    className={className}
  >
    <path
      fill="#65636D"
      d="M10.117 3.55q.483.483.708 1.1.225.616.158 1.267a.56.56 0 0 1-.183.425.6.6 0 0 1-.433.175.58.58 0 0 1-.425-.175.58.58 0 0 1-.175-.425 1.6 1.6 0 0 0-.05-.834A1.7 1.7 0 0 0 9.3 4.4a1.9 1.9 0 0 0-.683-.433q-.4-.15-.85-.067a.57.57 0 0 1-.425-.183.6.6 0 0 1-.175-.434q0-.25.175-.425a.58.58 0 0 1 .425-.175 2.76 2.76 0 0 1 1.25.159q.615.225 1.1.708M8 2q-.317 0-.617.025t-.6.092a.72.72 0 0 1-.508-.084.68.68 0 0 1-.308-.4.63.63 0 0 1 .058-.516.57.57 0 0 1 .408-.3Q6.817.733 7.208.7 7.6.667 8 .667q2.283 0 4.175 1.2A7.86 7.86 0 0 1 15.067 5.1a1.25 1.25 0 0 1 .133.567q0 .15-.025.291a1 1 0 0 1-.092.275q-.3.667-.741 1.25-.442.584-.975 1.067a.56.56 0 0 1-.467.15.6.6 0 0 1-.433-.267.74.74 0 0 1-.142-.508.69.69 0 0 1 .225-.458q.4-.384.733-.834.334-.45.584-.966a6.5 6.5 0 0 0-2.409-2.675A6.36 6.36 0 0 0 8 2m0 8.667a7.3 7.3 0 0 1-4.083-1.209A8.66 8.66 0 0 1 1 6.283a1 1 0 0 1-.125-.291 1.3 1.3 0 0 1-.042-.325q0-.167.034-.317.032-.15.116-.3.333-.667.775-1.275a6.8 6.8 0 0 1 1.009-1.108l-1.384-1.4a.65.65 0 0 1-.175-.475A.65.65 0 0 1 1.4.333.63.63 0 0 1 1.867.15q.283 0 .466.183l11.334 11.334a.65.65 0 0 1 .191.458.62.62 0 0 1-.191.475.63.63 0 0 1-.467.183.63.63 0 0 1-.467-.183L10.4 10.3a8 8 0 0 1-2.4.367M3.7 3.6a7 7 0 0 0-.883.95 6 6 0 0 0-.684 1.117 6.5 6.5 0 0 0 2.409 2.675A6.36 6.36 0 0 0 8 9.333q.333 0 .65-.041.317-.042.65-.092l-.6-.633a3 3 0 0 1-.35.075 2.4 2.4 0 0 1-.35.025 2.9 2.9 0 0 1-2.125-.875A2.9 2.9 0 0 1 5 5.667q0-.185.025-.35.026-.167.075-.35z"
    ></path>
  </svg>
);

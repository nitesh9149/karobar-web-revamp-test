import { Page } from "@/components/ui/page";
import { HeadingXl } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useUserStore } from "@/stores/user";
import { Fragment } from "react";
import { DashboardQuickStats } from "@/features/dashboard/components/dashboard-quick-stats";
import { UpcomingReminders } from "@/features/dashboard/components/upcoming-reminders";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { AmountVisibilityProvider } from "@/features/dashboard/context/amount-visibility";
import { CashFlowSection } from "@/features/dashboard/components/cash-flow-section";
import { DashboardPageActions } from "@/features/dashboard/components/dashboard-actions";
import { TotalBalanceSection } from "@/features/dashboard/components/total-balance-section";
import { PersonalCallOutCardSlider } from "@/features/dashboard/components/personal-call-out-card-slider";
import { useBusinessStore } from "@/stores/business";

function DashboardGreeting() {
  const userFullname = useUserStore((state) => state.user.fullName);
  return <HeadingXl>Welcome {userFullname}</HeadingXl>;
}

function DashboardPage() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );
  return (
    <Page>
      <AmountVisibilityProvider>
        <div className="gap-3 pb-6 flex md:flex-row flex-col md:items-center">
          <DashboardGreeting />
          <DashboardPageActions />
        </div>
        <DashboardQuickStats />
      </AmountVisibilityProvider>

      <Fragment>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-6">
          <div className="space-y-6">
            <CashFlowSection />
            <RecentTransactions />
          </div>

          <div className="space-y-6">
            <TotalBalanceSection />
            {!isPersonalFinance && <PersonalCallOutCardSlider />}
            <UpcomingReminders />
          </div>
        </div>
      </Fragment>
    </Page>
  );
}

DashboardLayoutWrapper(DashboardPage);
export default DashboardPage;

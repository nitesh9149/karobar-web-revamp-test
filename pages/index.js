import { Page, PageActions } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessStore } from "@/stores/business";
import { HeadingXl } from "@/components/ui/typography";
import { DashboardQuickStats } from "@/features/dashboard/components/dashboard-quick-stats";
import { UpcomingReminders } from "@/features/dashboard/components/upcoming-reminders";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { CashFlowSection } from "@/features/dashboard/components/cash-flow-section";
import { TotalBalanceSection } from "@/features/dashboard/components/total-balance-section";
import { PersonalCallOutCardSlider } from "@/features/dashboard/components/personal-call-out-card-slider";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions";
import { TogglePrivacyMode } from "@/features/dashboard/components/toggle-privacy-mode";
import { useShallow } from "zustand/react/shallow";
import { useUserStore } from "@/stores/user";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { isCurrentBusinessArchived } from "@/utils";
import { QuickPosButton } from "@/components/quick-pos-button";
import ReferAndWinCard from "@/features/dashboard/components/refer-and-win-card";
import { PopupAdDialog } from "@/features/banner-and-ads/componentss/popup-ad";
import BannerImageCarousel from "@/features/banner-and-ads/componentss/banner-image-carousel";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

function DashboardPage() {
  const { t } = useTranslation();

  const { privacyMode, userFullname } = useUserStore(
    useShallow((state) => ({
      userFullname: state.user.fullName,
      privacyMode: state.user.meta.userSettings.privacyMode,
    })),
  );

  const { isPersonalFinance, business } = useBusinessStore((state) => ({
    isPersonalFinance: state.business.isPersonalFinance,
    business: state.business,
  }));

  const isPermissionViewHomepageStats = useStaffPermissionCheck(
    "view_homepage_stats",
  );

  const isPermissionViewTransactionReports = useStaffPermissionCheck(
    "view_transaction_reports",
  );
  const isPermissionViewItem = useStaffPermissionCheck("view_item");
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const displayQuickPosButton =
    isPermissionViewItem &&
    isPermissionCreateSale &&
    !isPersonalFinance &&
    !isCurrentBusinessArchived();

  return (
    <Page>
      <NextSeo title="dashboard" />

      <PopupAdDialog />

      <div className="gap-3 pb-6 flex md:flex-row flex-col md:items-center">
        <HeadingXl>
          {isCurrentBusinessArchived()
            ? business.name
            : t("greeting", { name: userFullname })}
        </HeadingXl>

        <PageActions className="flex-row sm:ml-0 md:ml-auto">
          {isPermissionViewHomepageStats && privacyMode && (
            <TogglePrivacyMode />
          )}
          {displayQuickPosButton && <QuickPosButton />}
          {!isCurrentBusinessArchived() && (
            <DashboardQuickActions privacyMode={privacyMode} />
          )}
        </PageActions>
      </div>

      {isPermissionViewHomepageStats && <DashboardQuickStats />}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-6">
        <div className="space-y-6">
          {isPermissionViewHomepageStats && <CashFlowSection />}
          <BannerImageCarousel />
          {isPermissionViewTransactionReports && <RecentTransactions />}
        </div>
        <div className="space-y-6">
          {isPermissionViewHomepageStats && <TotalBalanceSection />}
          <BannerAdSection bannerSectionName="webDashboardTop" />
          {!isPersonalFinance && !isCurrentBusinessArchived() && (
            <PersonalCallOutCardSlider />
          )}
          <UpcomingReminders />
          <ReferAndWinCard />
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(DashboardPage);
export default DashboardPage;

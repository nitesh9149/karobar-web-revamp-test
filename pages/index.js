import { Page, PageActions } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessStore } from "@/stores/business";
import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { DashboardQuickStats } from "@/features/dashboard/components/dashboard-quick-stats";
import { UpcomingReminders } from "@/features/dashboard/components/upcoming-reminders";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { CashFlowSection } from "@/features/dashboard/components/cash-flow-section";
import { TotalBalanceSection } from "@/features/dashboard/components/total-balance-section";
import { PersonalCallOutCardSlider } from "@/features/dashboard/components/personal-call-out-card-slider";
import { NextSeo } from "next-seo";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions";
import { Fragment, useEffect } from "react";
import { useRouter } from "next/router";
import { TogglePrivacyMode } from "@/features/dashboard/components/toggle-privacy-mode";
import { useShallow } from "zustand/react/shallow";
import { useUserStore } from "@/stores/user";
import { isCurrentBusinessArchived } from "@/utils";
import { QuickPosButton } from "@/components/quick-pos-button";

function DashboardPage() {
  const router = useRouter();

  const { privacyMode, userFullname } = useUserStore(
    useShallow((state) => ({
      privacyMode: state.user.meta.userSettings.privacyMode,
      userFullname: state.user.fullName,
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

  useEffect(() => {
    if (router.query.profile) {
      router.replace("/");
    }
  }, [router]);

  return (
    <Fragment>
      {/* {!isCurrentBusinessArchived() && (
        <div className="bg-surface-info py-4 px-8">
          <BodyMd className="text-info-active flex gap-2 items-center">
            <span aria-hidden>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
              >
                <mask
                  id="mask0_6339_22486"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="currentColor" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_6339_22486)">
                  <path
                    fill="#3E63DD"
                    d="M12 17c.283 0 .52-.096.713-.288A.968.968 0 0013 16v-4a.968.968 0 00-.287-.713A.968.968 0 0012 11a.968.968 0 00-.713.287A.968.968 0 0011 12v4c0 .283.096.52.287.712.192.192.43.288.713.288zm0-8c.283 0 .52-.096.713-.287A.967.967 0 0013 8a.967.967 0 00-.287-.713A.968.968 0 0012 7a.968.968 0 00-.713.287A.967.967 0 0011 8c0 .283.096.52.287.713.192.191.43.287.713.287zm0 13a9.738 9.738 0 01-3.9-.788 10.099 10.099 0 01-3.175-2.137c-.9-.9-1.612-1.958-2.137-3.175A9.738 9.738 0 012 12c0-1.383.263-2.683.788-3.9a10.099 10.099 0 012.137-3.175c.9-.9 1.958-1.612 3.175-2.137A9.738 9.738 0 0112 2c1.383 0 2.683.263 3.9.788a10.098 10.098 0 013.175 2.137c.9.9 1.613 1.958 2.137 3.175A9.738 9.738 0 0122 12a9.738 9.738 0 01-.788 3.9 10.098 10.098 0 01-2.137 3.175c-.9.9-1.958 1.613-3.175 2.137A9.738 9.738 0 0112 22z"
                  ></path>
                </g>
              </svg>
            </span>{" "}
            📢 नयाँ आर्थिक वर्षको लागी पुरानो बुक close गरी पुन सुरुवात गर्न
            Settings मा गएर Business Profile भित्र तल Danger Area भित्र Close
            Fiscal Year option बाट सजिलै गर्न सक्नुहुनेछ। यदि तपाईंले नयाँ
            प्रोफाइल बनाई सक्नुभएको छ भने चाहिँ यो फेरी गर्नु पर्दैन। धन्यवाद।
          </BodyMd>
        </div>
      )} */}

      <Page>
        <NextSeo title="Dashboard" />

        <div className="gap-3 pb-6 flex md:flex-row flex-col md:items-center">
          <HeadingXl>
            {isCurrentBusinessArchived()
              ? business?.name
              : `Welcome ${userFullname}`}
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
            {isPermissionViewTransactionReports && <RecentTransactions />}
          </div>
          <div className="space-y-6">
            {isPermissionViewHomepageStats && <TotalBalanceSection />}
            {!isPersonalFinance && !isCurrentBusinessArchived() && (
              <PersonalCallOutCardSlider />
            )}
            <UpcomingReminders />
          </div>
        </div>
      </Page>
    </Fragment>
  );
}

DashboardLayoutWrapper(DashboardPage);
export default DashboardPage;

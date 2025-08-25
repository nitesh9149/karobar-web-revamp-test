import { ManageStaffsDialogs } from "@/features/staffs/components/manage-staffs-dialogs";
import { WatchVideo } from "@/features/staffs/components/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { rolePermissions } from "@/data/roles-permissions";
import { StaffsTable } from "@/features/staffs/components/staffs-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useInfiniteStaffs } from "@/features/staffs/queries-mutations";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { region } from "@/config/region";

const ManageStaffsPage = () => {
  const { t } = useTranslation();
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteStaffs();

  const staffsCount = data?.pages?.[0]?.count ?? 0;
  const staffList = data?.pages.flatMap((page) => page.results);

  return (
    <>
      <NextSeo title="manageStaffs" />
      <Page>
        <PageHeader
          title={`${t("manageStaffs")} ${
            staffsCount > 0 ? "(" + staffsCount + ")" : ""
          }`}
        >
          {region.enableMultiStaff && (
            <PageActions>
              <ManageStaffsDialogs
                isEditMode={false}
                rolePermissions={{ ...rolePermissions }}
              />
            </PageActions>
          )}
        </PageHeader>
        <div className="pt-10">
          <WatchVideo />
        </div>
        <StaffsTable
          staffsCount={staffsCount}
          staffsList={staffList}
          isLoading={isLoading}
          fetchNextPage={fetchNextPage}
          isFetching={isFetching}
          isFetchingNextPage={isFetchingNextPage}
        />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ManageStaffsPage);
export default ManageStaffsPage;

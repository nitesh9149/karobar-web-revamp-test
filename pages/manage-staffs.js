import { ManageStaffsDialogs } from "@/features/manage-staffs/components/manage-staffs-dialogs";
import { WatchVideo } from "@/features/manage-staffs/components/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { rolePermissions } from "@/data/roles-permissions";
import { StaffsTable } from "@/features/manage-staffs/components/staffs-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { useInfiniteStaffs } from "@/features/manage-staffs/queries-mutations";

const ManageStaffsPage = () => {
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteStaffs();
  const staffList = data?.pages.flatMap((page) => page.results);
  const staffsCount = data?.pages?.[0]?.count ?? 0;

  return (
    <>
      <NextSeo title="Manage Staffs" />
      <Page>
        <PageHeader
          title={`Manage Staffs ${
            staffsCount > 0 ? "(" + staffsCount + ")" : ""
          }`}
        >
          <PageActions>
            <ManageStaffsDialogs
              isEditMode={false}
              rolePermissions={{ ...rolePermissions }}
            />
          </PageActions>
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

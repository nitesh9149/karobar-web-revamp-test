import { ManageStaffsDialogs } from "@/components/manage-staffs/manage-staffs-dialogs";
import { StaffsTable } from "@/components/manage-staffs/staffs-table";
import { WatchVideo } from "@/components/manage-staffs/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { rolePermissions } from "@/data/roles-permissions";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { usePaginatedStaffs } from "@/query-mutations/manage-staffs";
import { NextSeo } from "next-seo";

const ManageStaffsPage = () => {
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = usePaginatedStaffs();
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
              mode="add"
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

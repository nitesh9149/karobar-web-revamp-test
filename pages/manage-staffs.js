import { ManageStaffsDialogs } from "@/components/manage-staffs/manage-staffs-dialogs";
import { StaffsTable } from "@/components/manage-staffs/staffs-table";
import { WatchVideo } from "@/components/manage-staffs/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useStaffs } from "@/query-mutations/manage-staffs";
import { NextSeo } from "next-seo";

const ManageStaffsPage = () => {
  const { data, isLoading } = useStaffs();
  return (
    <>
      <NextSeo title="Manage Staffs" />
      <Page>
        <PageHeader
          title={`Manage Staffs ${
            data?.count > 0 ? "(" + data?.count + ")" : ""
          }`}
        >
          <PageActions>
            <ManageStaffsDialogs mode="add" />
          </PageActions>
        </PageHeader>
        <div className="pt-10">
          <WatchVideo />
        </div>
        <StaffsTable staffsList={data?.results} isLoading={isLoading} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ManageStaffsPage);
export default ManageStaffsPage;

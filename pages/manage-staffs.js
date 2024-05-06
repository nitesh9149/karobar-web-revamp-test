import { ManageStaffsDialogs } from "@/components/manage-staffs/manage-staffs-dialogs";
import { StaffsTable } from "@/components/manage-staffs/staffs-table";
import { WatchVideo } from "@/components/manage-staffs/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Head from "next/head";
import { useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { LoadingIndicator } from "@/components/ui/loading-indicator";

const ManageStaffsPage = () => {
  const { data, isLoading, isRefetching } = useQuery({
    queryKey: ["staffs"],
    queryFn: async function () {
      const response = await authAxios.get("/staffs/");
      return response.data;
    },
  });
  return (
    <>
      <Page>
        <Head>
          <title>Manage Staffs</title>
        </Head>
        <PageHeader
          title={`Manage Staffs ${
            data?.count > 0 ? "(" + data?.count + ")" : ""
          }`}
        >
          <PageActions>
            <ManageStaffsDialogs mode="add" />
          </PageActions>
        </PageHeader>
        <div className="pt-10 pb-4">
          <WatchVideo />
        </div>
        <StaffsTable staffsList={data?.results} isLoading={isLoading} />
      </Page>
      <LoadingIndicator loading={isRefetching} />
    </>
  );
};

DashboardLayoutWrapper(ManageStaffsPage);
export default ManageStaffsPage;

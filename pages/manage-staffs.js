import { ManageStaffsDialogs } from "@/components/manage-staffs/manage-staffs-dialogs";
import { StaffsTable } from "@/components/manage-staffs/staffs-table";
import { WatchVideo } from "@/components/manage-staffs/watch-video";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";

const ManageStaffsPage = () => {
  return (
    <Page>
      <PageHeader title="Manage Staffs (02)">
        <PageActions>
          <ManageStaffsDialogs mode="add" />
        </PageActions>
      </PageHeader>
      <div className="pt-10 pb-4">
        <WatchVideo />
      </div>
      <StaffsTable />
    </Page>
  );
};

DashboardLayoutWrapper(ManageStaffsPage);
export default ManageStaffsPage;

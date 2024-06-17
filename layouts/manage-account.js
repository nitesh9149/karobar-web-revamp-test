import React from "react";
import { BrowseAccounts } from "@/components/manage-account/browse-accounts";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";

function ManageAccountLayout({ children }) {
  return (
    <BrowseAndDetailLayout>
      <BrowseView>
        <BrowseAccounts />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
  );
}

function ManageAccountLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <ManageAccountLayout>{page}</ManageAccountLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { ManageAccountLayoutWrapper };

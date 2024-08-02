import React from "react";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";
import { BrowseAccounts } from "@/features/payment-accounts/components/browse-accounts";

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

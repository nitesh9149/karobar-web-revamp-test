import React from "react";
import { BrowseAccounts } from "@/components/manage-account/browse-accounts";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import { ErrorBoundary } from "@/components/error-boundary";

function ManageAccountLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseAccounts />
      </div>
      <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
        <ErrorBoundary>{children}</ErrorBoundary>
      </div>
    </div>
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

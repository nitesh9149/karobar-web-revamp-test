import React from "react";
import { Page } from "@/components/ui/page";
import { NotebookEditor } from "@/components/notebook-editor";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

function NotebookCreatePage() {
  return (
    <Page>
      <NotebookEditor />
    </Page>
  );
}

export default NotebookCreatePage;
DashboardLayoutWrapper(NotebookCreatePage);

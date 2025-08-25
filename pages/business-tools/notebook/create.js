import React from "react";
import { Page } from "@/components/ui/page";
import { NotebookEditor } from "@/components/notebook-editor";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";

function NotebookCreatePage() {
  return (
    <Page>
      <NextSeo title="notebook" />
      <NotebookEditor />
    </Page>
  );
}

export default NotebookCreatePage;
DashboardLayoutWrapper(NotebookCreatePage);

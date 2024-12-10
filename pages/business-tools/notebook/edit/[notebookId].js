import React from "react";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NotebookEditor } from "@/components/notebook-editor";
import { useRouter } from "next/router";
import { useNotebookDetail } from "@/query-mutations/notebook";

function NotebookEditPage() {
  const router = useRouter();
  const { notebookId } = router.query;

  const { data, isLoading } = useNotebookDetail(notebookId);
  
  return (
    <Page>
      {!isLoading && (
        <NotebookEditor
          editMode={true}
          idx={notebookId}
          title={data?.title}
          body={data?.body}
          date={data?.created_on}
        />
      )}
    </Page>
  );
}

export default NotebookEditPage;
DashboardLayoutWrapper(NotebookEditPage);

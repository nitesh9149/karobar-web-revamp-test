import React from "react";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NotebookEditor } from "@/components/notebook-editor";
import { useRouter } from "next/router";

function NotebookEditPage() {
  const router = useRouter();
  const { notebookId } = router.query;

  return (
    <Page>
      <NotebookEditor
        editMode
        id={notebookId}
        title="Hello World is the new norm"
        description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Hic praesentium nisi et cum expedita minus voluptatibus facere asperiores deleniti quis quidem error dolor, consequatur unde, corrupti sed sit dolorum quae!"
      />
    </Page>
  );
}

export default NotebookEditPage;
DashboardLayoutWrapper(NotebookEditPage);

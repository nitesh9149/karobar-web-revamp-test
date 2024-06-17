import { BrowseItems } from "@/components/recycle-bin/browse-items";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";

function RecycleBinLayout({ children }) {
  return (
    <BrowseAndDetailLayout className="h-full flex">
      <BrowseView>
        <BrowseItems />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
  );
}

function RecycleBinLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <RecycleBinLayout>{page}</RecycleBinLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { RecycleBinLayoutWrapper };

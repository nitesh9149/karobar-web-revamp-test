import { BrowseItems } from "@/components/recycle-bin/browse-items";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayoutWrapper } from "./protected";

function RecycleBinLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseItems />
      </div>
      <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}

function RecycleBinLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayoutWrapper>
      <DashboardLayout>
        <RecycleBinLayout>{page}</RecycleBinLayout>
      </DashboardLayout>
    </ProtectedLayoutWrapper>
  );
}

export { RecycleBinLayoutWrapper };

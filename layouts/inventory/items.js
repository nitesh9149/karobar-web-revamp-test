import { ErrorBoundary } from "@/components/error-boundary";
import { DashboardLayout } from "../dashboard";
import { ProtectedLayout } from "../protected";
import { BrowseItems } from "@/components/inventory/item-detail/browse-items";

export default function ItemsLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="flex flex-col border-r border-border min-h-0 flex-grow-0 w-[420px] bg-background flex-shrink-0">
        <BrowseItems />
      </div>
      <div className="min-h-0 overflow-y-scroll scrollbar-thin flex-1">
        <ErrorBoundary>{children}</ErrorBoundary>
      </div>
    </div>
  );
}

function ItemsLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <ItemsLayout>{page}</ItemsLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { ItemsLayoutWrapper };

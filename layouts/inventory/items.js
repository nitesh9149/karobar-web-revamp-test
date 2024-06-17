import { DashboardLayout } from "../dashboard";
import { ProtectedLayout } from "../protected";
import { BrowseItems } from "@/components/inventory/item-detail/browse-items";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "../browse-and-detail";

export default function ItemsLayout({ children }) {
  return (
    <BrowseAndDetailLayout>
      <BrowseView>
        <BrowseItems />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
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

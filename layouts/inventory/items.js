import { DashboardLayout } from "../dashboard";
import { ProtectedLayout } from "../protected";
import { BrowseItems } from "@/components/inventory/item-detail/browse-items";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "../browse-and-detail";

function ItemsLayoutWrapper(component, permission) {
  component.getLayout = (page) => (
    <ProtectedLayout permission={permission}>
      <DashboardLayout>
        <BrowseAndDetailLayout>
          <BrowseView>
            <BrowseItems />
          </BrowseView>
          <DetailView>{page}</DetailView>
        </BrowseAndDetailLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { ItemsLayoutWrapper };

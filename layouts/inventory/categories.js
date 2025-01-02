import { BrowseCategories } from "@/components/inventory/categories/browse-categories";
import { DashboardLayout } from "../dashboard";
import { ProtectedLayout } from "../protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "../browse-and-detail";

function CategoriesLayout({ children }) {
  return (
    <BrowseAndDetailLayout>
      <BrowseView>
        <BrowseCategories />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
  );
}


function CategoriesLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <CategoriesLayout>{page}</CategoriesLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { CategoriesLayoutWrapper };

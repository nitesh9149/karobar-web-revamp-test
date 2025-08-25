import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { AddCategoryDialog } from "@/components/inventory/categories/add-category-dialog";
import { CategoriesTableSection } from "@/components/inventory/categories/manage-categories-table-section";
import { NextSeo } from "@/lib/next-seo";

export default function ManageItemCategories() {
  return (
    <>
      <NextSeo title="manageItemCategories" />
      <Page className="px-8">
        <div className="max-w-[620px] space-y-4">
          <ResponsivePageHeader back title="manageItemCategories">
            <AddCategoryDialog isEditMode={false} />
          </ResponsivePageHeader>
          <CategoriesTableSection />
        </div>
      </Page>
    </>
  );
}

SettingsLayoutWrapper(ManageItemCategories);

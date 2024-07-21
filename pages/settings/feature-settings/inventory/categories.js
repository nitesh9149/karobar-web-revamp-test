import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { NextSeo } from "next-seo";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { AddCategoryDialog } from "@/components/inventory/categories/add-category-dialog";
import { CategoriesTableSection } from "@/components/inventory/categories/manage-categories-table-section";

export const metadata = {
  title: "Manage Items Categories",
};

export default function ManageItemCategories() {
  return (
    <>
      <NextSeo title="Manage Items Categories" />
      <Page className="px-8">
        <div className="max-w-[620px] space-y-4">
          <ResponsivePageHeader back title="Manage Items Categories">
            <AddCategoryDialog isEditMode={false} />
          </ResponsivePageHeader>
          <CategoriesTableSection />
        </div>
      </Page>
    </>
  );
}

SettingsLayoutWrapper(ManageItemCategories);

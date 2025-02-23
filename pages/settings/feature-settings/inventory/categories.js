import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { NextSeo } from "next-seo";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { AddCategoryDialog } from "@/components/inventory/categories/add-category-dialog";
import { CategoriesTableSection } from "@/components/inventory/categories/manage-categories-table-section";
import { useTranslation } from "next-i18next";

export default function ManageItemCategories() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("manageItemCategories")} />
      <Page className="px-8">
        <div className="max-w-[620px] space-y-4">
          <ResponsivePageHeader back title={t("manageItemCategories")}>
            <AddCategoryDialog isEditMode={false} />
          </ResponsivePageHeader>
          <CategoriesTableSection />
        </div>
      </Page>
    </>
  );
}

SettingsLayoutWrapper(ManageItemCategories);

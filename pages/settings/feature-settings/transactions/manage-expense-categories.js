import React, { useState } from "react";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageIncomeExpenseCategoriesSection } from "@/components/settings/transactions/manage-income-expense-categories-section";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "@/features/income-expense/components/add-edit-income-expense-category-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

const ManageExpenseCategories = () => {
  const { t } = useTranslation();
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  return (
    <>
      <NextSeo title="manageExpenseCategories" />
      <Page className="bg-secondary px-8">
        <section className="max-w-[620px] space-y-4">
          <ResponsivePageHeader back title="manageExpenseCategories">
            {isPermissionCreateIncomeExpense && (
              <Dialog
                open={showCategoryDialog}
                onOpenChange={setShowCategoryDialog}
              >
                <DialogTrigger asChild>
                  <Button size="2" iconStart={PlusIcon}>
                    {t("addNewCategory")}
                  </Button>
                </DialogTrigger>
                <CategoryDialogContent title="addNewCategory">
                  <AddEditCategoryForm
                    mode="add"
                    category={{ type: "expense" }}
                    onCategoryCreate={() => setShowCategoryDialog(false)}
                  />
                </CategoryDialogContent>
              </Dialog>
            )}
          </ResponsivePageHeader>
          <div className="space-y-4 pt-4">
            <ManageIncomeExpenseCategoriesSection type="expense" />
          </div>
        </section>
      </Page>
    </>
  );
};

SettingsLayoutWrapper(ManageExpenseCategories);
export default ManageExpenseCategories;

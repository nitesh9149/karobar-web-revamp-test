import { EditIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditCategoryForm } from "./add-edit-category-form";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { useTranslation } from "next-i18next";

export const AddCategoryDialog = ({ isEditMode = false, category }) => {
  const { t } = useTranslation();
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  return (
    <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
      {isEditMode ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <IconButton intent="ghost" label="Category Edit Button">
                <EditIcon />
              </IconButton>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent title={t("editCategory")} />
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button intent="primary" size="2" iconStart={PlusIcon}>
            {t("addCategory")}
          </Button>
        </DialogTrigger>
      )}

      <DialogContentBordered
        className="max-w-[530px]"
        title={t(isEditMode ? "editCategory" : "addNewCategory")}
      >
        <AddEditCategoryForm
          isEditMode={isEditMode}
          category={category}
          afterSuccess={() => {
            setShowCategoryDialog(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
};

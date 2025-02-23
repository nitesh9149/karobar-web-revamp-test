import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { UnitForm, UnitFormContent } from "./unit-form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { EditIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useTranslation } from "next-i18next";

const AddEditUnitDailog = ({ isEditMode = false, unitDetails }) => {
  const { t } = useTranslation();
  const [showUnitDialog, setShowUnitDailog] = useState(false);

  return (
    <Dialog open={showUnitDialog} onOpenChange={setShowUnitDailog}>
      {isEditMode ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <IconButton intent="ghost" label="Units Edit Button">
                <EditIcon />
              </IconButton>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent title={t("editUnit")} />
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            {t("addNewUnit")}
          </Button>
        </DialogTrigger>
      )}
      <UnitFormContent title={t(isEditMode ? "editUnit " : "addNewUnit")}>
        <UnitForm
          isEditMode={isEditMode}
          unitDetails={unitDetails}
          onClose={() => setShowUnitDailog(false)}
        />
      </UnitFormContent>
    </Dialog>
  );
};
export { AddEditUnitDailog };

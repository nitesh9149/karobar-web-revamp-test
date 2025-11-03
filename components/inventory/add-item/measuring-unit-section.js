import { useState } from "react";
import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "@/components/default-unit-form";
import { CaretRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/utils";
import { useTranslation } from "next-i18next";

export const MeasuringUnitSection = ({
  value,
  onChange,
  type,
  cantChange = true,
  selectedPrimaryUnit,
  selectedSecondaryUnit,
  isEditMode,
}) => {
  const { t } = useTranslation();
  const [isDialogOpen, setDialogOpen] = useState(false);
  return (
    <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          iconEnd={CaretRight}
          intent="outline"
          className={cn(
            "justify-between font-normal px-3 h-11 bg-background hover:bg-secondary active:bg-secondary text-default-tertiary",
            selectedPrimaryUnit && "text-default",
          )}
        >
          {selectedSecondaryUnit
            ? `${selectedPrimaryUnit} / ${selectedSecondaryUnit}`
            : selectedPrimaryUnit || t("selectUnits")}
        </Button>
      </DialogTrigger>
      {!cantChange ? (
        <DefaultUnitDialogContent title={t("selectMeasuringUnit")}>
          <DefaultUnitForm
            action={onChange}
            initialvalues={value}
            type={type}
            isEditMode={isEditMode}
            selectedPrimaryUnit={selectedPrimaryUnit}
            selectedSecondaryUnit={selectedSecondaryUnit}
            onClose={() => setDialogOpen(false)}
          />
        </DefaultUnitDialogContent>
      ) : (
        <DialogContentBasic
          className="max-w-[420px]"
          title={t("cannotChangeUnit")}
          description={t("cannotChangeUnitDesc")}
        >
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline" size="2">
                {t("okayGotIt")}
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContentBasic>
      )}
    </Dialog>
  );
};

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
import { useState } from "react";

export const MeasuringUnitSection = ({
  value,
  onChange,
  type,
  cantChange = true,
  selectedPrimaryUnit,
  selectedSecondaryUnit,
  isEditMode,
}) => {
  const [isDialogOpen, setDialogOpen] = useState(false);
  return (
    <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          iconEnd={CaretRight}
          intent="outline"
          className={cn(
            "justify-between font-normal px-3 h-11 bg-background hover:bg-secondary active:bg-secondary text-default-tertiary",
            selectedPrimaryUnit && "text-default"
          )}
        >
          {selectedSecondaryUnit
            ? `${selectedPrimaryUnit} / ${selectedSecondaryUnit}`
            : selectedPrimaryUnit || "Select Units"}
        </Button>
      </DialogTrigger>
      {!cantChange ? (
        <DefaultUnitDialogContent title="Select Measuring Unit">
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
          title="Cannot change this Unit"
          className="max-w-[420px]"
          description="You can not change this unit as it is already being used in a transaction."
        >
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline" size="2">
                Ok, Got it
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContentBasic>
      )}
    </Dialog>
  );
};

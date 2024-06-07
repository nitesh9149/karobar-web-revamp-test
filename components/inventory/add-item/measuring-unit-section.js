import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "@/components/default-unit-form";
import { CaretRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/utils";
import { useState } from "react";

export const MeasuringUnitSection = ({
  value,
  onChange,
  type,
  selectedPrimaryUnit,
  selectedSecondaryUnit,
}) => {
  //check for default unit after api integrationz
  const isDefaultUnitSet = false;
  const [isDialogOpen, setDialogOpen] = useState(false);
  return (
    <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button
          iconEnd={CaretRight}
          intent="outline"
          disabled={isDefaultUnitSet}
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
      <DefaultUnitDialogContent title="Select Measuring Unit">
        <DefaultUnitForm
          action={onChange}
          initialvalues={value}
          type={type}
          selectedPrimaryUnit={selectedPrimaryUnit}
          selectedSecondaryUnit={selectedSecondaryUnit}
          onClose={() => setDialogOpen(false)}
        />
      </DefaultUnitDialogContent>
    </Dialog>
  );
};

import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "@/components/default-unit-form";
import { CaretRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const MeasuringUnitSection = ({ value, onChange, type }) => {
  //check for default unit after api integration
  const isDefaultUnitSet = false;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          iconEnd={CaretRight}
          intent="outline"
          disabled={isDefaultUnitSet}
          className={cn(
            "justify-between font-normal px-3 h-11 bg-background hover:bg-secondary active:bg-secondary text-default-tertiary",
            value?.primaryUnit && "text-default"
          )}
        >
          {value?.primaryUnit
            ? value?.secondaryUnit
              ? `${value.primaryUnit} / ${value.secondaryUnit}`
              : value.primaryUnit
            : "Select Unit"}
        </Button>
      </DialogTrigger>
      <DefaultUnitDialogContent title="Select Measuring Unit">
        <DefaultUnitForm action={onChange} initialValues={value} type={type} />
      </DefaultUnitDialogContent>
    </Dialog>
  );
};

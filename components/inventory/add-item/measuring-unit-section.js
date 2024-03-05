"use client";
import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "@/components/default-unit-form";
import { CaretRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import React, { useState } from "react";

export const MeasuringUnitSection = ({ value, onChange, type }) => {
  //check for default unit after api integration
  const isDefaultUnitSet = false;
  const [isUnitDialogOpen, setUnitDialogOpen] = useState(false);
  return (
    <>
      <Button
        iconEnd={CaretRight}
        intent="outline"
        onClick={() => setUnitDialogOpen(true)}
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
      <Dialog open={isUnitDialogOpen} onOpenChange={setUnitDialogOpen}>
        <DefaultUnitDialogContent title="Select Measuring Unit">
          <DefaultUnitForm
            action={onChange}
            initialValues={value}
            closeDialog={() => setUnitDialogOpen(false)}
            type={type}
          />
        </DefaultUnitDialogContent>
      </Dialog>
    </>
  );
};

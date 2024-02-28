"use client";
import { DefaultUnitForm } from "@/components/default-unit-form";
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
        <DialogContent className="p-0 lg:max-w-lg">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Select Measuring Unit</DialogTitle>
          </DialogHeader>
          <DefaultUnitForm
            action={onChange}
            initialValues={value}
            closeDialog={() => setUnitDialogOpen(false)}
            type={type}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

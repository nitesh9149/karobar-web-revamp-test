"use client";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToggle } from "@/hooks/use-toggle";
import React from "react";

export const HSNDialog = ({ onChange }) => {
  const [isHsnDialogOpen, toggleHsnDialog] = useToggle();
  return (
    <>
      <Button
        intent="plain"
        className="p-0 text-primary-hover self-start"
        size="5"
        onClick={toggleHsnDialog}
      >
        Find HSN Code
      </Button>

      <Dialog open={isHsnDialogOpen} onOpenChange={toggleHsnDialog}>
        <DialogContent className="p-6 max-w-[400px] lg:right-6 lg:top-6 lg:left-auto lg:translate-x-0 lg:translate-y-0">
          <DialogHeader>
            <DialogTitle>HSN</DialogTitle>
          </DialogHeader>
          <Command className="bg-transparent p-0 pt-4">
            <CommandInput
              placeholder="Search HSN of the item ..."
              className="h-9 bg-background border-border mx-1"
              aria-label="Search HSN of The Item By Name"
            />
            <div className="max-h-[75vh] overflow-auto scrollbar-thin">
              <CommandEmpty>No HSN found.</CommandEmpty>
              <CommandGroup>
                {hsnItems.map((item) => (
                  <CommandItem
                    className="py-3 flex items-start justify-start gap-4 rounded-none cursor-pointer"
                    key={item.value}
                    value={item.label}
                    onSelect={(currentValue) => {
                      const value = hsnItems.find(
                        (option) => option.label.toLowerCase() === currentValue
                      )?.value;
                      onChange(value ?? "");
                      toggleHsnDialog();
                    }}
                  >
                    <span className="min-w-[75px] font-medium">
                      {item.value}
                    </span>
                    <span className="text-defaultSecondary font-normal">
                      {item.label}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </div>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
};

const hsnItems = [
  { label: "Wheat", value: "1001" },
  { label: "Rice", value: "1003" },
  { label: "GroundNuts", value: "1005" },
  { label: "Almonds", value: "1006" },
  { label: "Fried Rice", value: "1008" },
  { label: "Fabrics of Silk", value: "1009" },
  { label: "Sweaters", value: "1010" },
  { label: "Pullovers", value: "1023" },
  { label: "Sweaters and Pullovers", value: "1090" },
  { label: "Women's suits, jackets, and blazers", value: "1077" },
  {
    label: "Rice Medicaments (excluding vaccines) in measured doses or packing",
    value: "3803",
  },
];

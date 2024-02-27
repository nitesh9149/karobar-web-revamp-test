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
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useToggle } from "@/hooks/use-toggle";
import React from "react";

export const HSNDialog = ({ onChange, type = "HSN" }) => {
  const [isHsnDialogOpen, toggleHsnDialog] = useToggle();
  return (
    <>
      <Button
        intent="plain"
        className="p-0 text-primary-hover self-start"
        size="5"
        onClick={toggleHsnDialog}
      >
        Find {type} Code
      </Button>

      <Sheet open={isHsnDialogOpen} onOpenChange={toggleHsnDialog}>
        <SheetContent className="p-0 w-full md:w-[400px]" side="right">
          <SheetTitle className="px-6 pt-6">{type}</SheetTitle>
          <Command className="px-6">
            <CommandInput
              placeholder="Search HSN of the item ..."
              className="border-border"
              aria-label="Search HSN of The Item By Name"
            />
            <CommandEmpty>No HSN found.</CommandEmpty>
            <div className="scrollbar-thin h-[calc(100vh-150px)] -mx-6 px-6 overflow-y-auto">
              <CommandGroup className="px-0">
                {hsnItems.map((item) => (
                  <CommandItem
                    className="py-3 px-1.5 flex items-start justify-start gap-4 rounded-none cursor-pointer"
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
        </SheetContent>
      </Sheet>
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
  { label: "Sweate", value: "1090" },
  { label: "Sweaterss", value: "1090" },
  { label: "Women's suits, jackets, and blazers", value: "1077" },
  {
    label: "Rice Medicaments (excluding vaccines) in measured doses or packing",
    value: "3803",
  },
  {
    label: "Rice (excluding vaccines) in measured doses or packing",
    value: "3803",
  },
  {
    label: "Rice Medicaments ( vaccines) in measured doses or packing",
    value: "3803",
  },
];

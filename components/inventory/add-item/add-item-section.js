"use client";
import React, { useState } from "react";
import { AddItemForm } from "./add-item-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DefaultUnitForm } from "@/components/settings/inventory/default-unit-form";
import { AddCategoryForm } from "@/components/settings/parties/add-category-form";

export const AddItemSection = () => {
  const [isUnitDialogOpen, setUnitDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setCategoryDialogOpen] = useState(false);
  return (
    <>
      <AddItemForm
        openUnitDialog={() => setUnitDialogOpen(true)}
        openCategoryDialog={() => setCategoryDialogOpen(true)}
      />
      <Dialog open={isUnitDialogOpen} onOpenChange={setUnitDialogOpen}>
        <DialogContent className="p-0 lg:max-w-lg">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Select Measuring Unit</DialogTitle>
          </DialogHeader>
          <DefaultUnitForm />
        </DialogContent>
      </Dialog>
      <Dialog open={isCategoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="p-0 max-w-lg">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <AddCategoryForm />
        </DialogContent>
      </Dialog>
    </>
  );
};

"use client";
import AddPartyForm from "../parties/_components/add-party-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CustomFieldForm from "../parties/_components/custom-field-form";
import { useState } from "react";

const DemoAddPage = () => {
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);
  const toggleCustomFieldModal = () => {
    setCustomFieldModalOpen(!isCustomFieldModalOpen);
  };
  const toggleAddPartyModal = () => {
    setAddPartyModalOpen(!isAddPartyModalOpen);
  };
  return (
    <div>
      <Button onClick={() => setAddPartyModalOpen(true)} intent="secondary">
        Open Form
      </Button>
      <Dialog open={isAddPartyModalOpen} onOpenChange={setAddPartyModalOpen}>
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-[850px] overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add New Party</DialogTitle>
          </DialogHeader>
          <AddPartyForm
            toggleCustomFieldModal={toggleCustomFieldModal}
            toggleAddPartyModal={toggleAddPartyModal}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={setCustomFieldModalOpen}
      >
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-lg overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Custom Field</DialogTitle>
          </DialogHeader>
          <CustomFieldForm />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DemoAddPage;

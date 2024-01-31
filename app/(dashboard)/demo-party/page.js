"use client";
import AddPartyForm from "../parties/_components/add-party-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CustomFieldForm from "../parties/_components/custom-field-form";
import { useState } from "react";

const DemoAddPage = () => {
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);
  console.log("iscustom", isAddPartyModalOpen);
  return (
    <div>
      <Button onClick={() => setAddPartyModalOpen(true)} intent="secondary">
        Open Form
      </Button>
      <Dialog open={isAddPartyModalOpen} onOpenChange={setAddPartyModalOpen}>
        {/* <DialogTrigger asChild>
          <Button intent="secondary">Open Form</Button>
        </DialogTrigger> */}
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-[850px] overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add New Party</DialogTitle>
          </DialogHeader>
          <div className="py-5">
            <AddPartyForm
              setCustomFieldModalOpen={setCustomFieldModalOpen}
              setAddPartyModalOpen={setAddPartyModalOpen}
            />
          </div>
          {/* <DialogFooter className="py-4 px-6 border-t-2 border-soft gap-4">
            <Button intent="outline">Save & New</Button>
            <Button intent="primary">Save Party</Button>
          </DialogFooter> */}
        </DialogContent>
      </Dialog>
      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={setCustomFieldModalOpen}
      >
        {/* <DialogTrigger asChild>
          <Button intent="secondary">Open Custom Form</Button>
        </DialogTrigger> */}
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-lg overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Custom Field</DialogTitle>
          </DialogHeader>
          <div className="py-5">
            <CustomFieldForm />
          </div>
          <DialogFooter className="py-4 px-6 border-t-2 border-soft gap-4">
            <DialogClose>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <Button intent="primary">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="w-[850px] m-auto flex items-center justify-center">
        <AddPartyForm />
      </div>
      <CustomFieldForm />
    </div>
  );
};

export default DemoAddPage;

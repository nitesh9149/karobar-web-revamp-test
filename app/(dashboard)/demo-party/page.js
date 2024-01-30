"use client";
import React from "react";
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

const page = () => {
  return (
    <div>
      <Dialog className="w-[850px]">
        <DialogTrigger asChild>
          <Button intent="secondary">Open Form</Button>
        </DialogTrigger>
        <DialogContent className="p-0 w-4/5 lg:w-full overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add New Party</DialogTitle>
          </DialogHeader>
          <div className="p-5">
            <AddPartyForm />
          </div>
          <DialogFooter className="py-4 px-6 border-t-2 border-soft gap-4">
            <Button intent="outline">Save & New</Button>
            <Button intent="primary">Save Party</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="w-[850px] m-auto flex items-center justify-center">
        <AddPartyForm />
      </div>
    </div>
  );
};

export default page;

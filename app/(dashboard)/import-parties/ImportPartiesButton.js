"use client";
import { ImportIcon, InfoCircledIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import React from "react";
import {
  DialogContent,
  Dialog,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

export function ImportPartiesButton() {
  return (
    <>
      <Dialog>
        <DialogTrigger />
        <Button size="2" iconStart={ImportIcon}>
          Success
        </Button>
      </Dialog>
      <Dialog>
        <DialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            Import Parties
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogTitle>Confirm Import Parties</DialogTitle>
          <DialogDescription>
            Are you sure you want to import 123 parties?
          </DialogDescription>
          <div className="relative overflow-hidden flex items-center gap-2 px-4 mt-4 py-5  h-14 rounded-1 bg-surface-error before:contents-[''] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-fill-error-active ">
            <span className="text-icon-error">
              <InfoCircledIcon />
            </span>
            <span className="text-error-active">
              You have still 5 error parties data.
            </span>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline">Correct Errors</Button>
            </DialogClose>
            <Button intent="primary">Upload Anyway</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

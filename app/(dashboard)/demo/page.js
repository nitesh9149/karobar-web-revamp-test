"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";

export default function DemoPage() {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  function handleDropdownItemSelect(event) {
    event.preventDefault();
  }

  return (
    <div className="h-full space-x-4 text-center">
      <React.Fragment>
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button intent="outline">Trigger</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent hidden={dialogOpen}>
            <DropdownMenuItem>Primary Bullet</DropdownMenuItem>
            <Dialog onOpenChange={handleDialogItemOpenChange}>
              <DialogTrigger asChild>
                <DropdownMenuItem
                  intent="secondary"
                  onSelect={handleDropdownItemSelect}
                >
                  Basic Dialog Trigger 1
                </DropdownMenuItem>
              </DialogTrigger>
              <DialogContentBasic
                title="Title"
                description="Lorem ipsum, dolor sit amet consectetur adipisicing elit. Autem, alias quam sint eligendi quibusdam culpa earum aliquam magnam sapiente harum pariatur aspernatur necessitatibus laborum consequatur sequi iure minima fugiat voluptatem!"
              >
                <DialogFooter>
                  <Button>Save Changes</Button>
                  <DialogClose asChild>
                    <Button intent="danger">Cancel</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContentBasic>
            </Dialog>
            <AlertDialog onOpenChange={handleDialogItemOpenChange}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  intent="error"
                  onSelect={handleDropdownItemSelect}
                >
                  Primary Trigger
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContentBasic
                title="Title"
                description="Lorem ipsum, dolor sit amet consectetur adipisicing elit. Autem, alias quam sint eligendi quibusdam culpa earum aliquam magnam sapiente harum pariatur aspernatur necessitatibus laborum consequatur sequi iure minima fugiat voluptatem!"
              >
                <AlertDialogFooter>
                  <AlertDialogAction asChild>
                    <Button>Save Changes</Button>
                  </AlertDialogAction>
                  <AlertDialogCancel asChild>
                    <Button intent="danger">Cancel</Button>
                  </AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContentBasic>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </React.Fragment>
    </div>
  );
}

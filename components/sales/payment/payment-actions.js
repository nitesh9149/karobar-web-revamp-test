"use client";
import { useToggle } from "@/hooks/use-toggle";
import React from "react";
import { PaymentDialogs } from "./payment-dialogs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditIcon, TrashIcon, VerticalDotsIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";

export const PaymentActions = ({ type = "Payment In", paymentDetails }) => {
  const [showPaymentDialog, togglePaymentDialog] = useToggle();
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  return (
    <div>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <IconButton intent="ghost">
                <VerticalDotsIcon />
              </IconButton>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent title="Options" />
        </Tooltip>
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              togglePaymentDialog();
              handleDialogItemOpenChange(!showPaymentDialog);
            }}
          >
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit {type}
          </DropdownMenuItem>
          <AlertDialog onOpenChange={handleDialogItemOpenChange}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                intent="error"
                onSelect={(e) => {
                  e.preventDefault();
                }}
              >
                <DropdownMenuIcon>
                  <TrashIcon />
                </DropdownMenuIcon>
                Delete {type}
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContentBasic
              className="max-w-md"
              title="Delete Transaction"
              description="Are you sure you want to delete this transaction? The transaction
          cannot be recovered once it has been deleted."
            >
              <AlertDialogFooter>
                <Button intent="outline" size="2">
                  Yes, Delete
                </Button>
                <AlertDialogCancel asChild>
                  <Button intent="danger" size="2">
                    Cancel
                  </Button>
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>
      <PaymentDialogs
        showPaymentDialog={showPaymentDialog}
        type={type}
        paymentDetails={paymentDetails}
        mode="Edit"
        handleDialogItemOpenChange={handleDialogItemOpenChange}
        togglePaymentDialog={() => {
          togglePaymentDialog();
          handleDialogItemOpenChange(!showPaymentDialog);
        }}
      />
    </div>
  );
};

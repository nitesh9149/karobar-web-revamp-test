"use client";
import React, { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DuplicateIcon,
  EditIcon,
  ShareIcon,
  TrashIcon,
  VerticalDotsIcon,
} from "@/components/icons";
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
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePayment } from "@/services/payments";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { useBusiness } from "@/context/business";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { PaymentDialogContent, PaymentForm } from "./payment-form";

export const PaymentActions = ({
  type = "Payment In",
  paymentDetails,
  isPdfActions = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const {
    business: { business },
  } = useBusiness();
  const router = useRouter();
  const { mutate, isPending } = useMutation({
    mutationFn: deletePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list", business.idx],
      });
      isPdfActions && router.push("/sales/payment-in");
      toast({
        title: "Payment Deleted Successfully",
      });
      setShowDeleteDialog(false);
    },
    onError() {
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  return (
    <div>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <IconButton
                label="payment actions"
                intent={isPdfActions ? "neutralOutline" : "ghost"}
              >
                <VerticalDotsIcon />
              </IconButton>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent title="Options" />
        </Tooltip>
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          {isPdfActions && (
            <>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <ShareIcon />
                </DropdownMenuIcon>
                Share
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <DuplicateIcon />
                </DropdownMenuIcon>
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
            </>
          )}
          <Dialog
            open={showPaymentDialog}
            onOpenChange={() => {
              setShowPaymentDialog(!showPaymentDialog);
              handleDialogItemOpenChange(!showPaymentDialog);
            }}
          >
            <DialogTrigger asChild>
              <DropdownMenuItem
                onSelect={(e) => {
                  e.preventDefault();
                }}
              >
                <>
                  <DropdownMenuIcon>
                    <EditIcon />
                  </DropdownMenuIcon>
                  Edit {type}
                </>
              </DropdownMenuItem>
            </DialogTrigger>
            <PaymentDialogContent title={`Edit ${type}`}>
              <PaymentForm
                type={type}
                isEditMode={true}
                serialNumber={paymentDetails?.number || ""}
                paymentDetails={paymentDetails}
                closeDialog={() => setShowPaymentDialog(false)}
              />
            </PaymentDialogContent>
          </Dialog>
          <AlertDialog
            open={showDeleteDialog}
            onOpenChange={() => {
              setShowDeleteDialog(!showDeleteDialog);
              handleDialogItemOpenChange(!showDeleteDialog);
            }}
          >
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
                <ButtonWithLoader
                  disabledAndLoading={isPending}
                  intent="outline"
                  size="2"
                  onClick={() => mutate(paymentDetails.idx)}
                >
                  Yes, Delete
                </ButtonWithLoader>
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
    </div>
  );
};

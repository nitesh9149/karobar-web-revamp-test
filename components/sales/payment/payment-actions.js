import React, { Fragment, useState } from "react";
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
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  PAYMENT_TYPE,
  PAYMENT_TYPE_TITLE,
  PAYMENT_TYPE_TRANS_KEY_MAPPING,
  PaymentDialogContent,
  PaymentForm,
} from "./payment-form";
import { useDeletePayment } from "@/features/payment/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const PaymentActions = ({
  type = PAYMENT_TYPE.paymentIn,
  paymentDetails,
  isPdfActions = false,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  const editPermissionKey =
    type === "payment-in" ? "edit_sale" : "edit_purchase";

  const deletePermissionKey =
    type === "payment-in" ? "delete_sale" : "delete_purchase";

  const isPermissionEditPaymentInOrOut =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const translatedType = t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]);

  return (
    <div>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        {(isPermissionEditPaymentInOrOut ||
          isPermissionDeleteSaleOrPurchase) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <IconButton
                  disabled={disabled}
                  label="payment actions"
                  intent={isPdfActions ? "neutralOutline" : "ghost"}
                >
                  <VerticalDotsIcon />
                </IconButton>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent title={t("moreActions")} />
          </Tooltip>
        )}
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          {/* {isPdfActions && (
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
          )} */}
          {isPermissionEditPaymentInOrOut && (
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
                    {t("editType", { type: translatedType })}
                  </>
                </DropdownMenuItem>
              </DialogTrigger>
              <PaymentDialogContent type={type} isEditMode>
                <PaymentForm
                  paymentDetails={paymentDetails}
                  closeDialog={() => {
                    handleDialogItemOpenChange(false);
                    setShowPaymentDialog(false);
                  }}
                />
              </PaymentDialogContent>
            </Dialog>
          )}
          {isPermissionDeleteSaleOrPurchase && (
            <AlertDialog
              open={showDeleteDialog}
              onOpenChange={() => {
                setShowDeleteDialog(!showDeleteDialog);
                handleDialogItemOpenChange(!showDeleteDialog);
              }}
            >
              <DeletePaymentAlertDialog
                type={type}
                isPdfActions={isPdfActions}
                idx={paymentDetails?.idx}
                afterSuccess={() => {
                  setShowDeleteDialog(false);
                }}
              >
                <DropdownMenuItem
                  intent="error"
                  onSelect={(e) => {
                    e.preventDefault();
                  }}
                >
                  <DropdownMenuIcon>
                    <TrashIcon />
                  </DropdownMenuIcon>
                  {t("deleteType", { type: translatedType })}
                </DropdownMenuItem>
              </DeletePaymentAlertDialog>
            </AlertDialog>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export function DeletePaymentAlertDialog({
  afterSuccess,
  isPdfActions,
  idx,
  type,
  children,
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  const deletePaymentMutation = useDeletePayment(idx, {
    onSuccess: (response) => {
      isPdfActions && router.push(`/${type}`);
      afterSuccess();
      toast({ title: response?.detail });
      mixpanel.trackViewTransactionAction({ type, del: true });
    },

    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  return (
    <Fragment>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-md"
        title={`${t("deleteTransaction")}?`}
        description={t("deleteTransactionConfirm")}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            size="2"
            intent="outline"
            onClick={() => deletePaymentMutation.mutate()}
            disabledAndLoading={deletePaymentMutation.isPending}
          >
            {t("yesDelete")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </Fragment>
  );
}

export { PaymentActions };

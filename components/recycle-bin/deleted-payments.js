"use client";
import React, { useState } from "react";
import { Button, ButtonWithLoader } from "../ui/button";
import { CycleIcon, FilterIcon, TrashIcon } from "../icons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { formatDate, formatNumber } from "@/utils";
import { Badge } from "../ui/badge";
import { HeaderSection } from "./header-section";
import { DeleteAllDialog } from "./delete-all-dialog";
import {
  TableActionWrapper,
  TableDeleteAction,
  TableRestoreAction,
} from "./table-actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Dialog } from "../ui/dialog";
import {
  PaymentDialogContent,
  PaymentForm,
} from "../sales/payment/payment-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import {
  useDeleteTransactionPermanently,
  useDeletedTransactions,
  useRestoreTransaction,
} from "@/query-mutations/transactions";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { RecycleBinEmptySection } from "./empty-section";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useToast } from "@/hooks/use-toast";
import { IconButton } from "../ui/icon-button";

export const DeletedPayments = () => {
  const [selectedFilter, setSelectedFilter] = useState(paymentTypes[0].value);
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useDeletedTransactions({
      type:
        selectedFilter === "all"
          ? ["payment-in", "payment-out"]
          : selectedFilter === "paymentIn"
          ? ["payment-in"]
          : ["payment-out"],
    });

  const paymentsCount = data?.pages?.[0]?.count ?? 0;
  const paymentsData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: paymentsData?.length,
      totalDbRowCount: paymentsCount,
    });

  return (
    <>
      <HeaderSection title="Payments" count={paymentsCount ?? 0}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button intent="outline" size="2" iconStart={FilterIcon}>
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup
              value={selectedFilter}
              onValueChange={setSelectedFilter}
            >
              {paymentTypes.map(({ label, value }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {paymentsCount > 0 && (
          <DeleteAllItemDialog
            idxs={paymentsData?.map((payment) => payment.idx)}
          />
        )}
      </HeaderSection>
      {!isLoading && paymentsCount === 0 ? (
        <RecycleBinEmptySection />
      ) : (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[450px] h-auto overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>Party Name</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Deleted Date</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={5} />
            ) : (
              paymentsData?.map((payment) => (
                <PaymentTableRow payment={payment} key={payment.idx} />
              ))
            )}
            {isFetchingNextPage && <TableSkeleton col={5} />}
          </TableBody>
        </Table>
      )}
    </>
  );
};

const DeleteAllItemDialog = ({ idxs }) => {
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
  const { toast } = useToast();

  const deleteMutation = useDeleteTransactionPermanently(
    { item_ids: idxs },
    {
      onSuccess: (response) => {
        const message = response?.detail;
        toast({ title: message, intent: "successOutline" });
        setShowDeleteAllDialog(false);
      },
      onError: (error) => {
        const message = error?.response?.detail;
        toast({
          title: "Unable to Delete",
          description: message || "Items can't be deleted",
          intent: "destructiveOutline",
        });
      },
    }
  );
  return (
    <AlertDialog
      open={showDeleteAllDialog}
      onOpenChange={setShowDeleteAllDialog}
    >
      <AlertDialogTrigger asChild>
        <Button
          //intent error needed
          intent="secondaryAccentBordered"
          iconStart={TrashIcon}
          className="bg-transparent hover:bg-transparent active:bg-transparent"
          size="2"
          disabled={idxs?.length === 0}
        >
          Delete All Permanently
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[420px]"
        title="Delete All Permanently?"
        description="Are you sure you want to delete all payments permanently? This will delete all the related transactions."
        note="Note: Once this is done data cannot be recovered"
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
            size="2"
            intent="outline"
            className="text-error"
          >
            Yes, Delete
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              No, Keep
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

const PaymentTableRow = ({ payment }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const openDeleteDialog = () => {
    setShowPaymentDialog(false);
    setShowDeleteDialog(true);
  };
  const openRestoreDialog = () => {
    setShowPaymentDialog(false);
    setShowRestoreDialog(true);
  };

  return (
    <>
      <TableRow onClick={() => setShowPaymentDialog(true)}>
        <TableCell>{payment?.party_name || TABLE_FALLBACK_TEXT}</TableCell>
        <TableCell>{currencyFormatter(payment?.total_amount ?? 0)}</TableCell>
        <TableCell>
          <Badge
            intent={
              payment?.type === "payment-in" ? "primarySoft" : "errorSoft"
            }
          >
            {payment?.type_name}
          </Badge>
        </TableCell>
        <TableCell>
          <Tooltip>
            <TooltipTrigger>{formatDate(payment?.deleted_on)}</TooltipTrigger>
            <TooltipContent
              title={formatDate(payment?.deleted_on, "dd MMM yyyy h:mm a")}
            />
          </Tooltip>
        </TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <TableActionWrapper>
            <AlertDialog
              open={showRestoreDialog}
              onOpenChange={setShowRestoreDialog}
            >
              <RestoreDialogContent
                idx={payment.idx}
                onSuccess={() => setShowRestoreDialog(false)}
              />
              <AlertDialogTrigger asChild>
                <Button
                  size="2"
                  intent="plain"
                  className="!px-3"
                  iconStart={CycleIcon}
                >
                  Restore
                </Button>
              </AlertDialogTrigger>
            </AlertDialog>
            <AlertDialog
              open={showDeleteDialog}
              onOpenChange={setShowDeleteDialog}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <IconButton
                      intent="ghost"
                      className="text-icon-error hover:text-icon-error"
                    >
                      <TrashIcon />
                    </IconButton>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent title="Delete Permanently" />
              </Tooltip>
              <DeleteDialogContent
                idx={payment.idx}
                onSuccess={() => setShowDeleteDialog(false)}
              />
            </AlertDialog>
          </TableActionWrapper>
        </TableCell>
      </TableRow>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <PaymentDialogContent
          title="Payment In #1"
          trailingNode={<Badge intent="errorSoft">Deleted</Badge>}
        >
          <PaymentForm
            isEditMode={true}
            paymentDetails={payment}
            readOnlyMode={true}
            readOnlyFooter={
              <>
                <Button
                  onClick={openDeleteDialog}
                  iconStart={TrashIcon}
                  intent="dangerOutline"
                >
                  Delete
                </Button>
                <Button onClick={openRestoreDialog} iconStart={CycleIcon}>
                  Restore
                </Button>
              </>
            }
          />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

const DeleteDialogContent = ({ idx, onSuccess }) => {
  const { toast } = useToast();
  const deleteMutation = useDeleteTransactionPermanently(idx, {
    onSuccess: (response) => {
      const message = response?.detail;
      toast({ title: message, intent: "successOutline" });
      onSuccess();
    },
    onError: (error) => {
      const message = error?.response?.detail;
      toast({
        title: "Unable to Delete",
        description: message || "Transaction can't be deleted",
        intent: "destructiveOutline",
      });
    },
  });

  return (
    <AlertDialogContentBasic
      className="max-w-[420px]"
      title="Delete Permanently?"
      description="Are you sure you want to delete this bill? This bill cannot be recovered once it has been deleted."
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            No, Keep
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          disabledAndLoading={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate()}
          size="2"
          intent="danger"
        >
          Yes, Delete
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const RestoreDialogContent = ({ idx, onSuccess }) => {
  const { toast } = useToast();
  const restoreMutation = useRestoreTransaction(idx, {
    onSuccess: (response) => {
      const message = response?.detail;
      toast({ title: message, intent: "successOutline" });
      onSuccess();
    },
    onError: (error) => {
      const message = error?.response?.detail;
      toast({
        title: "Unable to Restore",
        description: message || "Transaction can't be restored",
        intent: "destructiveOutline",
      });
    },
  });

  return (
    <AlertDialogContentBasic
      className="max-w-[420px]"
      title="Restore Bill?"
      description="Are you sure you want to restore this bill?"
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            Cancel
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          disabledAndLoading={restoreMutation.isPending}
          onClick={() => restoreMutation.mutate()}
          size="2"
        >
          Yes, Restore
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const paymentTypes = [
  { label: "All", value: "all" },
  { label: "Payment In", value: "paymentIn" },
  { label: "Payment Out", value: "paymentOut" },
];

"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { CycleIcon, FilterIcon, TrashIcon } from "../icons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { formatDate, formatNumber } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { ComponentHeader } from "./component-header";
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
import { Dialog, DialogClose } from "../ui/dialog";
import {
  PaymentDialogContent,
  PaymentForm,
} from "../sales/payment/payment-form";

export const DeletedPayments = () => {
  const [selectedFilter, setSelectedFilter] = useState(paymentTypes[0].value);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  return (
    <>
      <ComponentHeader title="Payments">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button intent="outline" size="2" iconStart={FilterIcon}>
              filter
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
        <DeleteAllDialog />
      </ComponentHeader>
      <Table>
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
          {new Array(5).fill().map((_, idx) => (
            <TableRow key={idx} onClick={() => setShowPaymentDialog(true)}>
              <TableCell>Party {idx + 1}</TableCell>
              <TableCell>Rs. {formatNumber(7000)}</TableCell>
              {/* change based on payment type */}
              <TableCell>
                <Badge intent={idx % 2 === 0 ? "primarySoft" : "errorSoft"}>
                  {idx % 2 === 0 ? "Purchase In #1" : "Payment Out #1"}
                </Badge>
              </TableCell>
              <TableCell>
                <Tooltip>
                  <TooltipTrigger>{formatDate(new Date())}</TooltipTrigger>
                  <TooltipContent
                    title={formatDate(new Date(), "dd MMM yyyy h:mm a")}
                  />
                </Tooltip>
              </TableCell>
              <TableCell>
                <TableActionWrapper>
                  <TableRestoreAction
                    title="Restore Bill?"
                    description="Are you sure you want to restore this bill?"
                  />
                  <TableDeleteAction description="Are you sure you want to delete this bill? This bill cannot be recovered once it has been deleted." />
                </TableActionWrapper>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <PaymentDialogContent title="Payment In #1">
          <PaymentForm />
        </PaymentDialogContent>
      </Dialog>
    </>
  );
};

const paymentTypes = [
  { label: "All", value: "all" },
  { label: "Payment In", value: "paymentIn" },
  { label: "Payment Out", value: "paymentOut" },
];

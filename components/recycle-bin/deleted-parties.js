import React from "react";
import { Button } from "../ui/button";
import { CycleIcon, TrashIcon } from "../icons";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { formatDate, formatNumber } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Badge } from "../ui/badge";
import { ComponentHeader } from "./component-header";
import { DeleteAllDialog } from "./delete-all-dialog";
import {
  TableActionWrapper,
  TableDeleteAction,
  TableRestoreAction,
} from "./table-actions";

export const DeletedParties = () => {
  return (
    <>
      <ComponentHeader title="Parties">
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
            <TableRow key={idx}>
              <TableCell>Party {idx + 1}</TableCell>
              <TableCell>Rs. {formatNumber(7000)}</TableCell>
              {/* change based on party type */}
              <TableCell>
                <Badge
                  intent={
                    idx % 3 === 0
                      ? "primarySoft"
                      : idx % 3 === 1
                      ? "errorSoft"
                      : "neutralSoft"
                  }
                >
                  {idx % 3 === 0
                    ? "To Receive"
                    : idx % 3 === 1
                    ? "To Give"
                    : "Settled"}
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
                    title="Restore Party?"
                    description="Are you sure you want to restore Arjun's Profile to your party List?"
                  />
                  <TableDeleteAction description="Are you sure you want to delete Arjun's Profile from your party List? This will delete all the related transaction." />
                </TableActionWrapper>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

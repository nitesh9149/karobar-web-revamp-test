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
import { formatDate } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { ComponentHeader } from "./component-header";
import { DeleteAllDialog } from "./delete-all-dialog";
import Avatar from "../avatar";
import { AvatarFallback, AvatarImage } from "../ui/avatar";
import { BodySm } from "../ui/typography";
import {
  TableActionWrapper,
  TableDeleteAction,
  TableRestoreAction,
} from "./table-actions";

export const DeletedItems = () => {
  return (
    <>
      <ComponentHeader title="Items">
        <DeleteAllDialog />
      </ComponentHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item Name</TableHead>
            <TableHead>Deleted Date</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(5).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell>
                <div className="flex gap-3 items-center">
                  <Avatar size="1">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZWdnfGVufDB8fDB8fHww"
                      alt="item image"
                    />
                    <AvatarFallback>item {idx + 1}</AvatarFallback>
                  </Avatar>
                  <BodySm className="max-w-32 truncate">item {idx + 1}</BodySm>
                </div>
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
                    title="Restore Item?"
                    description="Are you sure you want to restore this item?"
                  />
                  <TableDeleteAction description="Are you sure you want to delete this item from your Recycle bin? This will delete all the related transaction." />
                </TableActionWrapper>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { formatDate } from "@/lib/utils";
import { ComponentHeader } from "./component-header";
import { DeleteAllDialog } from "./delete-all-dialog";
import Avatar from "../avatar";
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
                  <Avatar
                    size="1"
                    alt={`Picture of ${idx + 1}`}
                    fallback={idx + 1}
                  />
                  <BodySm className="max-w-32 truncate text-default">
                    item {idx + 1}
                  </BodySm>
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

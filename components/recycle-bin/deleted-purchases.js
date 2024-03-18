"use client";
import React, { useState } from "react";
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
import { Button } from "../ui/button";
import { FilterIcon } from "../icons";

export const DeletedPurchases = () => {
  const [selectedFilter, setSelectedFilter] = useState(purchaseTypes[0].value);
  return (
    <>
      <ComponentHeader title="Purchases">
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
              {purchaseTypes.map(({ label, value }) => (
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
            <TableHead>Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Deleted Date</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(2).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell>Party {idx + 1}</TableCell>
              {/* change based on purchase type */}
              <TableCell>
                <Badge intent={idx % 2 === 0 ? "primarySoft" : "errorSoft"}>
                  {idx % 2 === 0 ? "Purchase return #1" : "Purchase #1"}
                </Badge>
              </TableCell>
              <TableCell>Rs. {formatNumber(7000)}</TableCell>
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
    </>
  );
};

const purchaseTypes = [
  { label: "All", value: "all" },
  { label: "Purchase", value: "purchase" },
  { label: "Purchase Return", value: "purchaseReturn" },
];

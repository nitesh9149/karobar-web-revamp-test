"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { FilterIcon } from "../icons";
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

export const DeletedOthers = () => {
  const [selectedFilter, setSelectedFilter] = useState(otherTypes[0].value);
  return (
    <>
      <ComponentHeader title="Others">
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
              {otherTypes.map(({ label, value }) => (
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
            <TableHead>Category Name</TableHead>
            <TableHead>type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Deleted Date</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(3).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell>Category {idx + 1}</TableCell>
              {/* change based on payment type */}
              <TableCell>
                <Badge intent={idx % 3 !== 2 ? "primarySoft" : "secondarySoft"}>
                  {idx % 3 === 0
                    ? "Transfer #1"
                    : idx % 3 === 1
                    ? "Add Amount #1"
                    : "Reduced Amount #1"}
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
                    title="Restore Invoice?"
                    description="Are you sure you want to restore this Add Amount from NMB Bank transaction?"
                  />
                  <TableDeleteAction description="Are you sure you want to delete Add Amount from NMB Bank transaction from your Recycle bin? " />
                </TableActionWrapper>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

const otherTypes = [
  { label: "All", value: "all" },
  { label: "Add Amount", value: "addAmount" },
  { label: "Reduced Amount", value: "reducedAmount" },
  { label: "Transfer", value: "transfer" },
];

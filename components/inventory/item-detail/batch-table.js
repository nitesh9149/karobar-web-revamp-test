import DateTooltip from "@/components/date-tooltip";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";

export default function BatchTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Batch Name</TableHead>
          <TableHead>Stock Quantity</TableHead>
          <TableHead>Mfg Date</TableHead>
          <TableHead>Expiry Date</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(16).keys()].map((id) => (
          <TableRow key={id}>
            <TableCell>Batch {id}</TableCell>
            <TableCell>100 PCS</TableCell>
            <TableCell>
              <DateTooltip date={Date.now()} />
            </TableCell>
            <TableCell>
              <DateTooltip date={Date.now()} />
            </TableCell>
            <TableCell>
              <Badge intent="secondarySurface">Expired {id + 1} days go</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

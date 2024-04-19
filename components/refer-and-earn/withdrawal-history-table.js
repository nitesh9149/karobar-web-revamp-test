import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";
import { BodySm } from "../ui/typography";
import { Badge } from "../ui/badge";
const data = [
  {
    id: 1,
    mode: "Esewa",
    date: "Oct 24, 2018",
    status: "completed",
    statusLabel: "Completed",
    amount: "Rs. 500",
  },
  {
    id: 2,
    mode: "Khalti",
    date: "Oct 30, 2017",
    status: "pending",
    statusLabel: "Pending",
    amount: "Rs. 500",
  },
  {
    id: 3,
    mode: "Esewa",
    date: "Jul 14, 2015",
    status: "rejected",
    statusLabel: "Rejected",
    amount: "Rs. 500",
  },
  {
    id: 4,
    mode: "Khalti",
    date: "Mar 23, 2013",
    status: "completed",
    statusLabel: "Completed",
    amount: "Rs. 500",
  },
  {
    id: 5,
    mode: "Esewa",
    date: "Aug 7, 2017",
    status: "pending",
    statusLabel: "Pending",
    amount: "Rs. 500",
  },
];
function WithdrawalHistoryTable() {
  return (
    <Table className="mt-4 border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Payment Mode</TableHead>
          <TableHead>Requested On</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(({ id, mode, date, status, statusLabel, amount }) => {
          return (
            <TableRow key={id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {mode == "Esewa" ? (
                    <Image src="/img/esewa.png" width="40" height="40" alt="esewa" />
                  ) : (
                    <Image src="/img/khalti.png" width="40" height="40" alt="khalti" />
                  )}

                  <BodySm className="text-default font-medium">{mode}</BodySm>
                </div>
              </TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>
                <Badge
                  intent={
                    status === "completed"
                      ? "primarySoft"
                      : status === "pending"
                      ? "orangeSoft"
                      : "errorSoft"
                  }
                >
                  {statusLabel}
                </Badge>
              </TableCell>
              <TableCell>{amount}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
export { WithdrawalHistoryTable };

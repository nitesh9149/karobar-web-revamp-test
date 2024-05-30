import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import Image from "next/image";
import { BodySm } from "../ui/typography";
import { Badge } from "../ui/badge";
import { formatDate, formatNumber } from "@/utils";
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
function WithdrawalHistoryTable({ withdrawalList, isLoading }) {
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
        {!isLoading ? (
          withdrawalList?.map(
            ({
              idx,
              payment_mode,
              payment_mode_title,
              created_on,
              status,
              status_title,
              amount,
            }) => {
              return (
                <TableRow key={idx}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {payment_mode == "esewa" ? (
                        <Image
                          src="/img/esewa.png"
                          width="40"
                          height="40"
                          alt="esewa"
                        />
                      ) : (
                        <Image
                          src="/img/khalti.png"
                          width="40"
                          height="40"
                          alt="khalti"
                        />
                      )}

                      <BodySm className="text-default font-medium">
                        {payment_mode_title}
                      </BodySm>
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(created_on)}</TableCell>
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
                      {status_title}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatNumber(Number(amount))}</TableCell>
                </TableRow>
              );
            }
          )
        ) : (
          <TableSkeleton col={4} row={5} />
        )}
      </TableBody>
    </Table>
  );
}
export { WithdrawalHistoryTable };

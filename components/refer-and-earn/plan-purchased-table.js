import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "../ui/typography";
import { formatDate, formatNumber } from "@/utils";

function PlanPurchasedTable({ planPurchased, isLoading }) {
  return (
    <Table className="mt-4 border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Purchased On</TableHead>
          <TableHead>My Earning</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          planPurchased?.map(({ idx, full_name, purchased_on, amount }) => {
            return (
              <TableRow key={idx}>
                <TableCell>{full_name}</TableCell>
                <TableCell>
                  {formatDate(purchased_on, "MMM dd, yyyy")}
                </TableCell>
                <TableCell>
                  <BodySm className="text-primary-hover">
                    +Rs. {formatNumber(amount)}
                  </BodySm>
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableSkeleton col={3} row={5} />
        )}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

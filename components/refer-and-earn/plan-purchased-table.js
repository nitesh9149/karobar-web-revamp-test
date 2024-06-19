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
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

function PlanPurchasedTable({ planPurchased }) {
  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Purchased On</TableHead>
          <TableHead>My Earning</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {planPurchased?.map(({ idx, full_name, purchased_on, amount }) => {
          return (
            <TableRow key={idx}>
              <TableCell>{full_name}</TableCell>
              <TableCell>
                <Tooltip>
                  <TooltipTrigger>{formatDate(purchased_on)}</TooltipTrigger>
                  <TooltipContent
                    title={formatDate(purchased_on, "dd MMM yyyy h:mm a")}
                  />
                </Tooltip>
              </TableCell>
              <TableCell>
                <BodySm className="text-primary-hover">
                  +Rs. {formatNumber(amount)}
                </BodySm>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

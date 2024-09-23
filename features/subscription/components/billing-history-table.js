import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { usePayments } from "../queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function BillingHistoryTable() {
  const { data: billingData, isLoading } = usePayments();
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Plan Name</TableHead>
          <TableHead>Start Date</TableHead>
          <TableHead>End Date</TableHead>
          <TableHead>Payment Method</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isLoading ? (
          <TableSkeleton col={5} row={10} />
        ) : (
          billingData?.map((item) => (
            <TableRow key={item.idx}>
              <TableCell>
                <div>
                  <BodySm className="text-default font-medium">
                    {item.package_title}
                  </BodySm>
                  {/* {item.name.plan_detail && (
                  <BodySm>{item.name.plan_detail}</BodySm>
                )} */}
                </div>
              </TableCell>
              <TableCell>
                <DateTooltip date={item.created_on} />
              </TableCell>
              <TableCell>
                <DateTooltip date={item.date} />
              </TableCell>
              <TableCell>{item.payment_method}</TableCell>
              <TableCell>{currencyFormatter(item.amount)}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
const data = [
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "1 user, 1 business",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "1 user, 1 business",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
];

export { BillingHistoryTable };

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";

function BillingHistoryTable() {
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
        {data.map((item, i) => (
          <TableRow key={i}>
            <TableCell>
              <div>
                <BodySm className="text-default font-medium">
                  {item.name.plan}
                </BodySm>
                {item.name.plan_detail && (
                  <BodySm>{item.name.plan_detail}</BodySm>
                )}
              </div>
            </TableCell>
            <TableCell>{item.start_date}</TableCell>
            <TableCell>{item.end_date}</TableCell>
            <TableCell>{item.payment_account}</TableCell>
            <TableCell>{item.amount}</TableCell>
          </TableRow>
        ))}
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

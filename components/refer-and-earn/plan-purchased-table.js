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
const data = [
  {
    name: "Bibek Thapa",
    date: "Oct 24, 2018",
    earnings: "+Rs. 500",
  },
  {
    name: "Nabin Sherpa",
    date: "Oct 30, 2017",
    earnings: "+Rs. 500",
  },
  {
    name: "Samikshya Acharya",
    date: "Jul 14, 2015",
    earnings: "+Rs. 500",
  },
  {
    name: "Ashish Khatri",
    date: "Mar 23, 2013",
    earnings: "+Rs. 500",
  },
  {
    name: "Sangita Lama",
    date: "Aug 7, 2017",
    earnings: "+Rs. 500",
  },
];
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

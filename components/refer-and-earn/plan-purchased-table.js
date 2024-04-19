import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "../ui/typography";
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
function PlanPurchasedTable() {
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
        {data.map(({ name, date, earnings }) => {
          return (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>
                <BodySm className="text-primary-hover">{earnings}</BodySm>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

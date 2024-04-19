import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NotificationIcon } from "../icons";
import { Button } from "../ui/button";
const data = [
  {
    name: "Bibek Thapa",
    date: "Oct 24, 2018",
  },
  {
    name: "Nabin Sherpa",
    date: "Oct 30, 2017",
  },
  {
    name: "Samikshya Acharya",
    date: "Jul 14, 2015",
  },
  {
    name: "Ashish Khatri",
    date: "Mar 23, 2013",
  },
  {
    name: "Sangita Lama",
    date: "Aug 7, 2017",
  },
];
function FriendsJoinedTable() {
  return (
    <Table className="mt-4 border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Date Joined</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(({ name, date }) => {
          return (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>
                <Button size="2" className="p-0 h-fit" iconStart={NotificationIcon} intent="plain">
                  Send Reminder
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export { FriendsJoinedTable };

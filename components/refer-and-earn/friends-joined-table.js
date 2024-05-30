import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { NotificationIcon } from "../icons";
import { Button } from "../ui/button";
import { formatDate } from "@/utils";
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
function FriendsJoinedTable({ friendsJoined, isLoading }) {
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
        {!isLoading ? (
          friendsJoined?.map(({ idx, full_name, joined_on }) => {
            return (
              <TableRow key={idx}>
                <TableCell>{full_name}</TableCell>
                <TableCell>{formatDate(joined_on, "MMM dd, yyyy")}</TableCell>
                <TableCell>
                  <Button
                    size="2"
                    className="p-0 h-fit"
                    iconStart={NotificationIcon}
                    intent="plain"
                  >
                    Send Reminder
                  </Button>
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

export { FriendsJoinedTable };

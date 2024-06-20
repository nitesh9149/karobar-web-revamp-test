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
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

function FriendsJoinedTable({ friendsJoined, isLoading }) {
  return (
    <Table containerClassName="border-soft">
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
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger>{formatDate(joined_on)}</TooltipTrigger>
                    <TooltipContent
                      title={formatDate(joined_on, "dd MMM yyyy h:mm a")}
                    />
                  </Tooltip>
                </TableCell>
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

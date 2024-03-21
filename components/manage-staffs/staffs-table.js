"use client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import DateTooltip from "../date-tooltip";
import { Badge } from "../ui/badge";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { InviteLink, InviteLinkDialogContent } from "./invite-link-dialog";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { EditIcon, LockIcon, TrashIcon } from "../icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { AddStaffDialogContent, AddStaffForm } from "./add-staff-form";
import { ManageStaffsDialogs } from "./manage-staffs-dialogs";

const FALLBACK_TEXT = "--";

export const StaffsTable = () => {
  const [sendInviteDialog, setShowSendInviteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Staff Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined Date</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(3).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell>Arjun Pant</TableCell>
              <TableCell>Admin</TableCell>
              <TableCell>
                <div className="flex flex-col items-start gap-1.5">
                  <Badge intent={idx % 3 === 2 ? "orangeSoft" : "primarySoft"}>
                    {idx % 3 === 2 ? "Pending" : "Active"}
                  </Badge>
                  {idx % 3 === 2 && (
                    <Button
                      size="2"
                      className="py-0"
                      intent="plain"
                      onClick={() => setShowSendInviteDialog(true)}
                    >
                      Send Invite Link
                    </Button>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {idx === 2 ? FALLBACK_TEXT : <DateTooltip date={Date.now()} />}
              </TableCell>
              <TableCell>
                {idx === 0 ? (
                  <IconButton label="No Permission" intent="ghost">
                    <LockIcon />
                  </IconButton>
                ) : (
                  <div className="flex gap-2 items-center">
                    <ManageStaffsDialogs />
                    <RemoveStaffDialog />
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={sendInviteDialog} onOpenChange={setShowSendInviteDialog}>
        <InviteLinkDialogContent>
          <InviteLink />
        </InviteLinkDialogContent>
      </Dialog>
    </>
  );
};

const RemoveStaffDialog = () => {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              size="2"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Remove Staff" />
      </Tooltip>
      <AlertDialogContentBasic
        className="lg:max-w-md"
        title="Remove Staff?"
        description="Are you sure you want to remove Dinesh from Manager role? "
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              Yes, Delete
            </Button>
          </AlertDialogCancel>
          <Button intent="danger" size="2">
            Cancel
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

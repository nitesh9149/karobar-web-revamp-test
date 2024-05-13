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
import { Button, ButtonWithLoader } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { LockIcon, TrashIcon } from "../icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { ManageStaffsDialogs } from "./manage-staffs-dialogs";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "../ui/skeleton";

export const StaffsTable = ({ staffsList, isLoading }) => {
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
        {!isLoading ? (
          <TableBody>
            {staffsList.map(
              ({
                idx,
                name,
                role,
                role_title,
                status,
                status_title,
                joined_on,
                invitation_code,
              }) => (
                <TableRow key={idx}>
                  <TableCell>{name}</TableCell>
                  <TableCell>{role_title}</TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1.5">
                      <Badge
                        intent={
                          status == "accepted"
                            ? "primarySoft"
                            : status == "pending"
                            ? "orangeSoft"
                            : "errorSoft"
                        }
                      >
                        {status_title}
                      </Badge>
                      {status == "pending" && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="2" className="p-0" intent="plain">
                              Send Invite Link
                            </Button>
                          </DialogTrigger>
                          <InviteLinkDialogContent>
                            <InviteLink
                              user={name}
                              link={`https://karobar.link/${invitation_code}`}
                            />
                          </InviteLinkDialogContent>
                        </Dialog>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {joined_on ? (
                      <DateTooltip date={new Date(joined_on)} />
                    ) : (
                      TABLE_FALLBACK_TEXT
                    )}
                  </TableCell>
                  <TableCell>
                    {role == "admin" ? (
                      <IconButton label="No Permission" intent="ghost">
                        <LockIcon />
                      </IconButton>
                    ) : (
                      <div className="flex gap-2 items-center">
                        <ManageStaffsDialogs
                          staffDetails={{ idx: idx, name: name, role: role }}
                        />
                        <RemoveStaffDialog
                          idx={idx}
                          name={name}
                          roleTitle={role_title}
                        />
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )
            )}
          </TableBody>
        ) : (
          <TableBody>
            <TableRow>
              <TableCell className="py-2" colSpan="5">
                <Skeleton className="h-[30px]" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="py-2" colSpan="5">
                <Skeleton className="h-[30px]" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="py-2" colSpan="5">
                <Skeleton className="h-[30px]" />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="py-2" colSpan="5">
                <Skeleton className="h-[30px]" />
              </TableCell>
            </TableRow>
          </TableBody>
        )}
      </Table>
    </>
  );
};

const RemoveStaffDialog = ({ idx, name, roleTitle }) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { mutate, isPending } = useMutation({
    mutationFn: async (idx) => {
      await authAxios.delete("/staffs/" + idx + "/");
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
      toast({
        intent: "successOutline",
        title: "Staff Deleted Successfullly!",
      });
    },
    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });
  function removeStaff() {
    mutate(idx);
  }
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
        description={`Are you sure you want to remove ${name} from ${roleTitle} role?`}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <ButtonWithLoader
              disabledAndLoading={isPending}
              onClick={removeStaff}
              intent="outline"
              size="2"
            >
              Yes, Delete
            </ButtonWithLoader>
          </AlertDialogCancel>
          <Button intent="danger" size="2">
            Cancel
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

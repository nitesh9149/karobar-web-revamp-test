"use client";
import React, { useState } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { EditIcon, PlusIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { AddStaffDialogContent, AddStaffForm } from "./add-staff-form";
import { Button } from "@/components/ui/button";
import { InviteLink, InviteLinkDialogContent } from "./invite-link-dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
export const ManageStaffsDialogs = ({
  staffDetails = null,
  rolePermissions,
  isEditMode = false,
}) => {
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false);
  const [showViewPermissionsDialog, setShowViewPermissionsDialog] =
    useState(false);
  const [showInviteLinkDialog, setShowInviteLinkDialog] = useState(false);
  const [invitationContent, setInvitationContent] = useState("");

  const isPermissionCreateStaff = useStaffPermissionCheck("create_staff");

  const isPermissionEditStaff = useStaffPermissionCheck("edit_staff");

  return (
    <>
      <Dialog open={showAddStaffDialog} onOpenChange={setShowAddStaffDialog}>
        {!isEditMode ? (
          <DialogTrigger asChild>
            {isPermissionCreateStaff && (
              <Button size="2" iconStart={PlusIcon}>
                Add New Staff
              </Button>
            )}
          </DialogTrigger>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                {isPermissionEditStaff && (
                  <IconButton intent="ghost" size="2">
                    <EditIcon />
                  </IconButton>
                )}
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent title="Edit Staff" />
          </Tooltip>
        )}
        <AddStaffDialogContent
          hidden={showViewPermissionsDialog}
          title={!isEditMode ? "Add New Staff" : "Edit Staff Details"}
        >
          <AddStaffForm
            staffDetails={staffDetails}
            rolePermissions={rolePermissions}
            isEditMode={isEditMode}
            onSuccessfullCreate={(invitationContent) => {
              setShowAddStaffDialog(false);
              if (invitationContent) {
                setInvitationContent(invitationContent);
                setShowInviteLinkDialog(true);
              }
            }}
            showViewPermissionsDialog={showViewPermissionsDialog}
            setShowViewPermissionsDialog={setShowViewPermissionsDialog}
          />
        </AddStaffDialogContent>
      </Dialog>
      <Dialog
        open={showInviteLinkDialog}
        onOpenChange={setShowInviteLinkDialog}
      >
        <InviteLinkDialogContent>
          <InviteLink
            name={invitationContent.name}
            link={`https://karobar.link/${invitationContent.invitationCode}`}
          />
        </InviteLinkDialogContent>
      </Dialog>
    </>
  );
};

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
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

export const ManageStaffsDialogs = ({
  staffDetails = null,
  rolePermissions,
  isEditMode = false,
}) => {
  const { t } = useTranslation();
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false);
  const [showViewPermissionsDialog, setShowViewPermissionsDialog] =
    useState(false);

  const [showInviteLinkDialog, setShowInviteLinkDialog] = useState(false);
  const [invitationContent, setInvitationContent] = useState(null);

  const isPermissionEditStaff = useStaffPermissionCheck("edit_staff");
  const isPermissionCreateStaff = useStaffPermissionCheck("create_staff");

  console.log({ isPermissionCreateStaff, isPermissionCreateStaff });

  return (
    <>
      <Dialog open={showAddStaffDialog} onOpenChange={setShowAddStaffDialog}>
        {!isEditMode ? (
          <DialogTrigger asChild>
            {isPermissionCreateStaff && (
              <Button size="2" iconStart={PlusIcon}>
                {t("addNewStaff")}
              </Button>
            )}
          </DialogTrigger>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                {isPermissionEditStaff && (
                  <IconButton
                    size="2"
                    intent="ghost"
                    onClick={() => {
                      mixpanel.trackViewStaffAction({ edit: true });
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                )}
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent title="editStaff" />
          </Tooltip>
        )}
        <AddStaffDialogContent
          hidden={showViewPermissionsDialog}
          title={!isEditMode ? "addNewStaff" : "editStaffDetails"}
        >
          <AddStaffForm
            staffDetails={staffDetails}
            rolePermissions={rolePermissions}
            isEditMode={isEditMode}
            onSuccessfullCreate={(invitationContent) => {
              setShowAddStaffDialog(false);
              if (invitationContent) {
                setShowInviteLinkDialog(true);
                setInvitationContent(invitationContent);
              }
            }}
            showViewPermissionsDialog={showViewPermissionsDialog}
            setShowViewPermissionsDialog={setShowViewPermissionsDialog}
          />
        </AddStaffDialogContent>
      </Dialog>

      {invitationContent && (
        <Dialog
          open={showInviteLinkDialog}
          onOpenChange={setShowInviteLinkDialog}
        >
          <InviteLinkDialogContent>
            <InviteLink
              name={invitationContent.name}
              invitationCode={invitationContent.invitationCode}
            />
          </InviteLinkDialogContent>
        </Dialog>
      )}
    </>
  );
};

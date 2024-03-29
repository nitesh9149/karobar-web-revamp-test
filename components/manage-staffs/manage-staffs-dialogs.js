"use client";
import React, { useState } from "react";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { AddStaffDialogContent, AddStaffForm } from "./add-staff-form";
import {
  EditPermissionsDialogContent,
  EditPermissionsForm,
} from "./edit-permissions-form";
import {
  ViewPermissions,
  ViewPermissionsDialogContent,
} from "./view-permissions";
import { Button } from "../ui/button";

export const ManageStaffsDialogs = ({ mode = "edit", staffDetails = {} }) => {
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false);
  const [showViewPermissionsDialog, setShowViewPermissionsDialog] =
    useState(false);
  const [showEditPermissionsDialog, setShowEditPermissionsDialog] =
    useState(false);

  const openViewPermissionsDialog = () => {
    setShowAddStaffDialog(false);
    setShowViewPermissionsDialog(true);
  };

  const closeViewPermissionsDialog = () => {
    setShowViewPermissionsDialog(false);
    setShowAddStaffDialog(true);
  };

  const openEditPermissionsDialog = () => {
    setShowViewPermissionsDialog(false);
    setShowEditPermissionsDialog(true);
  };

  const closeEditPermissionsDialog = () => {
    setShowEditPermissionsDialog(false);
    setShowViewPermissionsDialog(true);
  };

  return (
    <>
      <Dialog open={showAddStaffDialog} onOpenChange={setShowAddStaffDialog}>
        {mode === "add" ? (
          <DialogTrigger asChild>
            <Button size="2" iconStart={PlusIcon}>
              Add New Staff
            </Button>
          </DialogTrigger>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                <IconButton intent="ghost" size="2">
                  <EditIcon />
                </IconButton>
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent title="Edit Staff" />
          </Tooltip>
        )}
        <AddStaffDialogContent
          title={mode === "add" ? "Add New Staff" : "Edit Staff Details"}
        >
          <AddStaffForm
            mode={mode}
            staffDetails={staffDetails}
            onManagePermissions={openViewPermissionsDialog}
          />
        </AddStaffDialogContent>
      </Dialog>
      <Dialog
        open={showViewPermissionsDialog}
        onOpenChange={setShowViewPermissionsDialog}
      >
        <ViewPermissionsDialogContent
          title="Partner's Permissions"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Add Staff"
              onClick={closeViewPermissionsDialog}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <ViewPermissions onOpenEditDialog={openEditPermissionsDialog} />
        </ViewPermissionsDialogContent>
      </Dialog>
      <Dialog
        open={showEditPermissionsDialog}
        onOpenChange={setShowEditPermissionsDialog}
      >
        <EditPermissionsDialogContent
          title="Edit Partner's Permissions"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Add Staff"
              onClick={closeEditPermissionsDialog}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <EditPermissionsForm />
        </EditPermissionsDialogContent>
      </Dialog>
    </>
  );
};

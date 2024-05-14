"use client";
import React, { useState } from "react";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { ChevronLeft, EditIcon, PlusIcon } from "../icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { AddStaffDialogContent, AddStaffForm } from "./add-staff-form";
import { useForm } from "react-hook-form";
import {
  EditPermissionsDialogContent,
  EditPermissionsForm,
} from "./edit-permissions-form";
import {
  ViewPermissions,
  ViewPermissionsDialogContent,
} from "./view-permissions";
import { Button } from "../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { rolePermissions } from "@/data/roles-permissions";
import { STAFF_ROLES } from "@/data/constants";
import { InviteLink, InviteLinkDialogContent } from "./invite-link-dialog";
export const ManageStaffsDialogs = ({ staffDetails = null, mode = "edit" }) => {
  let getRolePermissions = localStorage.getItem(STAFF_ROLES)
    ? JSON.parse(localStorage.getItem(STAFF_ROLES))
    : rolePermissions;
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false);
  const [showViewPermissionsDialog, setShowViewPermissionsDialog] =
    useState(false);
  const [showEditPermissionsDialog, setShowEditPermissionsDialog] =
    useState(false);
  const [showInviteLinkDialog, setShowInviteLinkDialog] = useState(false);
  const [invitationContent, setInvitationContent] = useState("");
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
  const saveEditPermissionsDialog = () => {
    setShowEditPermissionsDialog(false);
    setShowAddStaffDialog(true);
  };
  const form = useForm({
    resolver: zodResolver(AddStaffSchema),
    defaultValues: {
      name: staffDetails?.name || "",
      role: staffDetails?.role || roleTypes[0].value,
    },
  });
  let selectedRole = roleTypes.find(
    (element) => element.value == form.watch().role
  );
  const permissions = useQuery({
    queryKey: ["permissions"],
    queryFn: async function () {
      const response = await authAxios.get("/permissions/");
      return response.data;
    },
  });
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
            staffIdx={staffDetails?.idx}
            form={form}
            rolePermissionsList={getRolePermissions[selectedRole.value]}
            roleTypes={roleTypes}
            mode={mode}
            onSuccessfullCreate={(invitationContent) => {
              setShowAddStaffDialog(false);
              setInvitationContent(invitationContent);
              setShowInviteLinkDialog(true);
            }}
            onManagePermissions={openViewPermissionsDialog}
          />
        </AddStaffDialogContent>
      </Dialog>
      <Dialog
        open={showViewPermissionsDialog}
        onOpenChange={setShowViewPermissionsDialog}
      >
        <ViewPermissionsDialogContent
          title={`${selectedRole.label}'s Permissions`}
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
          <ViewPermissions
            rolePermissionsList={getRolePermissions[selectedRole.value]}
            permissionsList={permissions?.data}
            onOpenEditDialog={openEditPermissionsDialog}
          />
        </ViewPermissionsDialogContent>
      </Dialog>
      <Dialog
        open={showEditPermissionsDialog}
        onOpenChange={setShowEditPermissionsDialog}
      >
        <EditPermissionsDialogContent
          title={`${selectedRole.label}'s Permissions`}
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
          <EditPermissionsForm
            role={selectedRole.value}
            rolePermissionsList={getRolePermissions[selectedRole.value]}
            permissionsList={permissions?.data}
            savePermission={saveEditPermissionsDialog}
          />
        </EditPermissionsDialogContent>
      </Dialog>
      <Dialog
        open={showInviteLinkDialog}
        onOpenChange={setShowInviteLinkDialog}
      >
        <InviteLinkDialogContent>
          <InviteLink
            user={invitationContent.name}
            link={`https://karobar.link/${invitationContent.invitationCode}`}
          />
        </InviteLinkDialogContent>
      </Dialog>
    </>
  );
};
const roleTypes = [
  { label: "Business Partner", value: "business_partner" },
  { label: "Manager", value: "manager" },
  { label: "Inventory Manager", value: "inventory_manager" },
  { label: "Entry Person", value: "entry_person" },
  { label: "Accountant", value: "accountant" },
  { label: "Sales Person", value: "sales_person" },
];

const AddStaffSchema = z.object({
  name: z
    .string({ required_error: "Staff Name is required" })
    .min(3, { message: "Staff Name must be atleast 3 characters long" }),
  role: z.string().optional(),
});

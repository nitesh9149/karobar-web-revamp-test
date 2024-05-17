"use client";
import React, { useState } from "react";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { EditIcon, PlusIcon } from "../icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { AddStaffDialogContent, AddStaffForm } from "./add-staff-form";
import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { rolePermissions } from "@/data/roles-permissions";
import { STAFF_ROLES } from "@/data/constants";
import { InviteLink, InviteLinkDialogContent } from "./invite-link-dialog";
import { usePermissions } from "@/query-mutations/manage-staffs";
export const ManageStaffsDialogs = ({ staffDetails = null, mode = "edit" }) => {
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false);
  const [showInviteLinkDialog, setShowInviteLinkDialog] = useState(false);
  const [invitationContent, setInvitationContent] = useState("");
  let getRolePermissions = localStorage.getItem(STAFF_ROLES)
    ? JSON.parse(localStorage.getItem(STAFF_ROLES))
    : rolePermissions;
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
  const permissions = usePermissions();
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
            selectedRole={selectedRole}
            rolePermissionsList={getRolePermissions[selectedRole.value]}
            permissionsList={permissions?.data}
            roleTypes={roleTypes}
            mode={mode}
            onSuccessfullCreate={(invitationContent) => {
              setShowAddStaffDialog(false);
              if (invitationContent) {
                setInvitationContent(invitationContent);
                setShowInviteLinkDialog(true);
              }
            }}
            // onManagePermissions={openViewPermissionsDialog}
          />
        </AddStaffDialogContent>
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

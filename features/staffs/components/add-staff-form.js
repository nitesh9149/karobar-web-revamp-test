import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogBack,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodyMd } from "@/components/ui/typography";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioIndicator,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { cn } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateStaff } from "@/features/staffs/queries-mutations";
import {
  ViewPermissions,
  ViewPermissionsDialogContent,
} from "./view-permissions";
import { usePermissions } from "@/features/staffs/queries-mutations";
import { rolePermissions as rolesP } from "@/data/roles-permissions";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const AddStaffDialogContent = ({ title, leadingNode, children, ...props }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      title={t(title)}
      className="max-w-[600px]"
      leadingNode={leadingNode}
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
};

function getChangedPermissions(permission1, permission2) {
  const set1 = new Set(permission1);
  const set2 = new Set(permission2);

  // Find added permissions
  const added = [...set2].filter((permission) => !set1.has(permission));
  const removed = [...set1].filter((permission) => !set2.has(permission));

  if (!added.length && !removed.length) {
    return null;
  }

  return { added, removed };
}

const AddStaffForm = ({
  isEditMode,
  staffDetails,
  rolePermissions,
  onSuccessfullCreate,
  showViewPermissionsDialog,
  setShowViewPermissionsDialog,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [showEditPermissionsDialog, setShowEditPermissionsDialog] =
    useState(false);

  const [rolePermissionValues, setRolePermissionValues] = useState(
    staffDetails?.staffPermissions || rolePermissions[roleTypes[0].value],
  );

  const addStaffSchema = useAddStaffSchema();

  const form = useForm({
    resolver: zodResolver(addStaffSchema),
    defaultValues: {
      name: staffDetails?.name || "",
      role: staffDetails?.role || roleTypes[0].value,
    },
  });

  console.log({ staffDetails });

  let selectedRole = roleTypes.find(
    (element) => element.value == form.watch().role,
  );

  rolePermissions[selectedRole?.value] = isEditMode
    ? staffDetails?.staffPermissions
    : rolesP[selectedRole?.value];

  const permissions = usePermissions();
  const permissionsList = permissions?.data;

  const createOrUpdateStaffMutation = useCreateOrUpdateStaff({
    isEditMode,
    onSuccess: (data) => {
      toast({
        title: t(
          !isEditMode ? "staffAddedSuccessfully" : "staffUpdatedSuccessfully",
        ),
      });

      if (isEditMode) {
        const previousPermissions = staffDetails.staffPermissions;
        const updatedPermissions = data.meta.permissions;

        const changedPermissions = getChangedPermissions(
          previousPermissions,
          updatedPermissions,
        );

        mixpanel.trackStaffDetailEdit({
          origin: "edit",
          role: data.role !== staffDetails?.role ? data.role : null,
          permissions: changedPermissions,
        });
      } else {
        form.reset();

        const actualPermissions = data.meta.permissions;
        const defaultPermissions = rolePermissions[data.role];

        const changedPermissions = getChangedPermissions(
          defaultPermissions,
          actualPermissions,
        );

        mixpanel.trackStaffDetailEdit({
          origin: "create",
          role: data.role,
          permissions: changedPermissions,
        });
      }

      onSuccessfullCreate(
        !isEditMode
          ? {
              invitationCode: data.invitation_code,
              name: data.name,
            }
          : null,
      );
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  function onSubmit(data) {
    data.permissions = rolePermissionValues;
    if (isEditMode) {
      data.idx = staffDetails?.idx;
    }
    createOrUpdateStaffMutation.mutate(data);
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("staffName")}</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="enterName"
                        maxLength="100"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <Label id="roleDesc">{t("selectRole")}</Label>
                    <ButtonRadioGroup
                      value={field.value}
                      aria-labelledby="roleDesc"
                      onValueChange={field.onChange}
                      className="grid grid-cols-2 gap-3"
                    >
                      {roleTypes.map(({ label, value }) => (
                        <ButtonRadioItem
                          intent={
                            field.value === value
                              ? "primaryAccentBordered"
                              : "outline"
                          }
                          className="flex justify-between items-center p-4 "
                          key={value}
                          value={value}
                          onClick={() => {
                            setRolePermissionValues(rolePermissions[value]);
                          }}
                        >
                          <h3 className="text-16 font-normal">{t(label)}</h3>
                          <span
                            className={cn(
                              "size-4 rounded-full border-2 border-hover outline-none",
                              field.value === value && "border-primary",
                            )}
                          >
                            <ButtonRadioIndicator />
                          </span>
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />

              <div className="p-4 bg-surface-info flex gap-3 rounded-4">
                <span aria-hidden className="text-icon-active">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <mask
                      id="mask0_6339_22486"
                      style={{ maskType: "alpha" }}
                      width="24"
                      height="24"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="currentColor" d="M0 0H24V24H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6339_22486)">
                      <path
                        fill="#3E63DD"
                        d="M12 17c.283 0 .52-.096.713-.288A.968.968 0 0013 16v-4a.968.968 0 00-.287-.713A.968.968 0 0012 11a.968.968 0 00-.713.287A.968.968 0 0011 12v4c0 .283.096.52.287.712.192.192.43.288.713.288zm0-8c.283 0 .52-.096.713-.287A.967.967 0 0013 8a.967.967 0 00-.287-.713A.968.968 0 0012 7a.968.968 0 00-.713.287A.967.967 0 0011 8c0 .283.096.52.287.713.192.191.43.287.713.287zm0 13a9.738 9.738 0 01-3.9-.788 10.099 10.099 0 01-3.175-2.137c-.9-.9-1.612-1.958-2.137-3.175A9.738 9.738 0 012 12c0-1.383.263-2.683.788-3.9a10.099 10.099 0 012.137-3.175c.9-.9 1.958-1.612 3.175-2.137A9.738 9.738 0 0112 2c1.383 0 2.683.263 3.9.788a10.098 10.098 0 013.175 2.137c.9.9 1.613 1.958 2.137 3.175A9.738 9.738 0 0122 12a9.738 9.738 0 01-.788 3.9 10.098 10.098 0 01-2.137 3.175c-.9.9-1.958 1.613-3.175 2.137A9.738 9.738 0 0112 22z"
                      ></path>
                    </g>
                  </svg>
                </span>
                <div className="flex flex-col items-start justify-start gap-1 rounded-4">
                  <BodyMd className="font-medium" id="managePermissionsDesc">
                    {t("viewModifyStaffPermissionAccess")}
                  </BodyMd>
                  <Dialog
                    open={showViewPermissionsDialog}
                    onOpenChange={setShowViewPermissionsDialog}
                  >
                    <DialogTrigger asChild>
                      <Button
                        aria-describedby="managePermissionsDesc"
                        intent="plain"
                        className="text-info-active p-0"
                      >
                        {t("managePermissions")}
                      </Button>
                    </DialogTrigger>
                    <ViewPermissionsDialogContent
                      title={t("rolePermissions", {
                        role: t(selectedRole.label),
                      })}
                      hidden={showEditPermissionsDialog}
                      leadingNode={
                        <DialogBack
                          onClick={() => {
                            setShowViewPermissionsDialog(false);
                          }}
                        />
                      }
                    >
                      <ViewPermissions
                        selectedRole={selectedRole}
                        rolePermissionsList={rolePermissionValues}
                        setRolePermissionValues={setRolePermissionValues}
                        permissionsList={permissionsList}
                        showEditPermissionsDialog={showEditPermissionsDialog}
                        setShowEditPermissionsDialog={
                          setShowEditPermissionsDialog
                        }
                      />
                    </ViewPermissionsDialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="outline">{t("cancel")}</Button>
            </DialogClose>
            <ButtonWithLoader
              disabledAndLoading={createOrUpdateStaffMutation?.isPending}
              intent="primary"
              type="submit"
            >
              {t(!isEditMode ? "addStaff" : "updateStaff")}
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const roleTypes = [
  { label: "partner", value: "business_partner" },
  { label: "manager", value: "manager" },
  { label: "accountant", value: "accountant" },
  { label: "salesPerson", value: "sales_person" },
  { label: "stockManager", value: "inventory_manager" },
  { label: "entryPerson", value: "entry_person" },
];

function useAddStaffSchema() {
  const { t } = useTranslation();

  return z.object({
    name: z.string().min(1, { message: t("staffNameRequired") }),
    role: z.string().optional(),
  });
}

export { AddStaffDialogContent, AddStaffForm };

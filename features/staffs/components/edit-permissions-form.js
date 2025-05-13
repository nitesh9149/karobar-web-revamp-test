import React from "react";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import mixpanel from "@/lib/mixpanel";
import PermissionCardForThreeColLayout from "./permission-card";

const EditPermissionsDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[1080px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const EditPermissionsForm = ({
  role,
  rolePermissionsList,
  permissionsList,
  setRolePermissionValues,
  savePermission,
  ...props
}) => {
  const { toast } = useToast();
  const permissionsCategory = permissionsList.map((element) => {
    return element.permissions;
  });

  let defaultPermissionCategory = [];

  for (let i = 0; i < permissionsCategory.length; i++) {
    let list = [];
    for (let j = 0; j < permissionsCategory[i].length; j++) {
      if (rolePermissionsList.includes(permissionsCategory[i][j].code)) {
        list.push(permissionsCategory[i][j].code);
      }
    }
    defaultPermissionCategory.push(list);
  }

  const form = useForm({
    defaultValues: {
      permissionsCategory: defaultPermissionCategory,
    },
  });

  const onSubmit = (values) => {
    const updatedRolePermissions = values.permissionsCategory.flat();

    if (!updatedRolePermissions.includes("view_sale")) {
      if (
        updatedRolePermissions.includes("edit_sale") ||
        updatedRolePermissions.includes("delete_sale")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Sale permission is required to edit or delete a sale.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_purchase")) {
      if (
        updatedRolePermissions.includes("edit_purchase") ||
        updatedRolePermissions.includes("delete_purchase")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Purchase permission is required to edit or delete a purchase.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_income_expense")) {
      if (
        updatedRolePermissions.includes("edit_income_expense") ||
        updatedRolePermissions.includes("delete_income_expense")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Income & Expenses permission is required to edit or delete income and expenses.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_item")) {
      if (
        updatedRolePermissions.includes("edit_item") ||
        updatedRolePermissions.includes("delete_item")
      ) {
        toast({
          intent: "destructiveOutline",
          title: "The View Item permission is required to edit or delete item.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_item")) {
      if (
        updatedRolePermissions.includes("create_adjustments") ||
        updatedRolePermissions.includes("edit_adjustments") ||
        updatedRolePermissions.includes("delete_adjustments")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Item permission is required to create, edit or delete adjustments.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_item_category")) {
      if (updatedRolePermissions.includes("edit_delete_item_category")) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Item Category permission is required to edit or delete item category.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_customer")) {
      if (
        updatedRolePermissions.includes("edit_customer") ||
        updatedRolePermissions.includes("delete_customer")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Customer permission is required to edit or delete customer.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_supplier")) {
      if (
        updatedRolePermissions.includes("edit_supplier") ||
        updatedRolePermissions.includes("delete_supplier")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Supplier permission is required to edit or delete supplier.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_notebook")) {
      if (
        updatedRolePermissions.includes("create_notebook") ||
        updatedRolePermissions.includes("edit_notebook") ||
        updatedRolePermissions.includes("delete_notebook")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Notebook permission is required to create, edit or delete notebook.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_account")) {
      if (
        updatedRolePermissions.includes("	edit_account") ||
        updatedRolePermissions.includes("delete_account") ||
        updatedRolePermissions.includes("edit_delete_transaction_adjustment") ||
        updatedRolePermissions.includes("add_account") ||
        updatedRolePermissions.includes("create_transaction_adjustment")
      ) {
        toast({
          intent: "destructiveOutline",
          title: "The View Account permission is required to manage accounts.",
        });
        return;
      }
    }

    if (!updatedRolePermissions.includes("view_staff")) {
      if (
        updatedRolePermissions.includes("create_staff") ||
        updatedRolePermissions.includes("edit_staff") ||
        updatedRolePermissions.includes("delete_staff")
      ) {
        toast({
          intent: "destructiveOutline",
          title:
            "The View Staff permission is required to create, edit or delete staff.",
        });
        return;
      }
    }

    setRolePermissionValues(updatedRolePermissions);
    savePermission();
    mixpanel.trackStaffEditPermissions();
    toast({ title: "Permissions updated successfully!" });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.stopPropagation();
          form.handleSubmit(onSubmit)(e);
        }}
        {...props}
      >
        <DialogContentBorderedScrollableArea>
          <div className="grid grid-cols-3 bg-secondary overflow-hidden">
            {permissionsList.map(({ idx, title, permissions }, index) => (
              <PermissionCardForThreeColLayout
                key={idx}
                index={index}
                count={permissionsList.length}
              >
                <FormField
                  control={form.control}
                  name="permissionsCategory"
                  render={({ field }) => (
                    <FormItem className="gap-0">
                      <div className="flex gap-3 gap-y-0 items-center py-2">
                        <FormControl>
                          <Checkbox
                            aria-description={title}
                            checked={
                              field.value[index].length == permissions.length
                            }
                            onCheckedChange={(checked) => {
                              return checked
                                ? field.onChange(
                                    field.value?.map((item, i) =>
                                      index == i
                                        ? permissions.map((obj) => obj.code)
                                        : item,
                                    ),
                                  )
                                : field.onChange(
                                    field.value?.map((item, i) =>
                                      index == i ? [] : item,
                                    ),
                                  );
                            }}
                          />
                        </FormControl>
                        <FormLabel
                          title={title}
                          className="text-16 font-semibold truncate"
                        >
                          {title}
                        </FormLabel>
                      </div>
                      {permissions.map(({ idx, title, code }) => (
                        <FormField
                          key={idx}
                          control={form.control}
                          name="permissionsCategory"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={idx}
                                className="flex-row items-center gap-3 py-2"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value[index]?.includes(code)}
                                    aria-description={title}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange(
                                            field.value.map((item, i) =>
                                              index == i
                                                ? [...item, code]
                                                : item,
                                            ),
                                          )
                                        : field.onChange(
                                            field.value?.map((item, i) =>
                                              index == i
                                                ? item.filter(
                                                    (value) => value !== code,
                                                  )
                                                : item,
                                            ),
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-16 font-normal">
                                  {title}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </PermissionCardForThreeColLayout>
            ))}
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">Save Permission</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const EditPermissionsSchema = z.object({
  permissionsCategory: z
    .array(z.string())
    .refine((value) => value.some((item) => item), {
      message: "You have to select at least one permission.",
    }),
});

export { EditPermissionsDialogContent, EditPermissionsForm };

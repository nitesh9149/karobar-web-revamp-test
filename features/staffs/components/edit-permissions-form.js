"use client";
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
    setRolePermissionValues(values.permissionsCategory.flat());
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-surface-disabled overflow-hidden">
            {permissionsList.map(({ idx, title, permissions }, index) => (
              <div key={idx} className="bg-secondary py-6 px-8">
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
                                        : item
                                    )
                                  )
                                : field.onChange(
                                    field.value?.map((item, i) =>
                                      index == i ? [] : item
                                    )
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
                                                : item
                                            )
                                          )
                                        : field.onChange(
                                            field.value?.map((item, i) =>
                                              index == i
                                                ? item.filter(
                                                    (value) => value !== code
                                                  )
                                                : item
                                            )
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
              </div>
            ))}
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={savePermission} type="submit">
            Save Permission
          </Button>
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

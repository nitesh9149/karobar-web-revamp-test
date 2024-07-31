import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { z } from "zod";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { useUpdatePartySettings } from "../queries-mutations";

const CustomFieldDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[420px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const CustomFieldForm = ({ afterSuccess, ...props }) => {
  const { mutate: createCustomFieldsFn, isPending } = useUpdatePartySettings();

  const form = useForm({
    resolver: zodResolver(customFieldSchema),
    defaultValues: {
      fieldName: "",
      fieldType: fieldTypes[0].value,
      showInPrint: false,
    },
  });

  function onSubmit(values) {
    createCustomFieldsFn({
      meta: {
        custom_fields: [
          {
            idx: crypto.randomUUID(),
            field_name: values.fieldName,
            field_type: values.fieldType,
            show_in_print: values.showInPrint,
            show_field: true,
          },
        ],
      },
    });
    afterSuccess();
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="fieldName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Field Name</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="Enter custom field name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fieldType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel id="fieldTypeDesc">Field Type</FormLabel>
                    <ButtonRadioGroup
                      value={field.value}
                      aria-labelledby="fieldTypeDesc"
                      onValueChange={field.onChange}
                    >
                      {fieldTypes.map(({ label, value }) => (
                        <ButtonRadioItem
                          intent={
                            field.value === value
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                          size="2"
                          key={value}
                          value={value}
                        >
                          {label}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="showInPrint"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-start space-x-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        {...field}
                      />
                    </FormControl>
                    <FormLabel className="text-default text-16 py-1">
                      Show in Print
                    </FormLabel>
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <ButtonWithLoader disabledAndLoading={isPending} type="submit">
              Save
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const fieldTypes = [
  { label: "Text", value: "text" },
  { label: "Number", value: "number" },
  { label: "Date", value: "date" },
];

const customFieldSchema = z.object({
  fieldName: z
    .string({ required_error: "Field Name is required" })
    .min(3, { message: "FieldName must be atleast 3 characters long" }),
  fieldType: z.string(),
  showInPrint: z.boolean().default(false).optional(),
});

export { CustomFieldDialogContent, CustomFieldForm };

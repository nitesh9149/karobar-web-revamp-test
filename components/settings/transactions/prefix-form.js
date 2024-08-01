import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const PrefixDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[432px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const PrefixForm = ({ ...props }) => {
  const form = useForm({
    resolver: zodResolver(prefixSchema),
    defaultValues: {
      prefix: "",
    },
  });

  const onSubmit = (values) => {
    console.log({ values });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <FormField
            control={form.control}
            name="prefix"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormLabel>Prefix</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="eg. Inv"
                    maxLength="120"
                    value={value}
                    onChange={(e) => {
                      let text = e.target.value;
                      // does not accept / and - charcters
                      text = text.replace(/-/g, "");
                      onChange(text);
                    }}
                    {...rest}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">Save</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const prefixSchema = z.object({
  prefix: z.string().min(1, { message: "Prefix is required" }),
});

const AddPrefixDialog = () => {
  const [isPrefixDialogOpen, setPrefixDialogOpen] = useState(false);
  return (
    <Dialog open={isPrefixDialogOpen} onOpenChange={setPrefixDialogOpen}>
      <DialogTrigger asChild>
        <Button size="2" iconStart={PlusIcon}>
          Add New Prefix
        </Button>
      </DialogTrigger>
      <PrefixDialogContent title="Create New Prefix">
        <PrefixForm onClose={() => setPrefixDialogOpen(false)} />
      </PrefixDialogContent>
    </Dialog>
  );
};

export { PrefixDialogContent, PrefixForm, AddPrefixDialog };

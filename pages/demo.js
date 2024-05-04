import { BusinessCategoryComboBox } from "@/components/business-category-combobox";
import { LocationIcon } from "@/components/icons";
import { Button, ButtonAsInput } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContentBasic,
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
import { inputVariants } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessCategories } from "@/query-mutations/business";
import { cn } from "@/utils";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function ComboboxDemo() {
  const [open, setOpen] = useState(false);
  const { data } = useBusinessCategories();
  const form = useForm({ defaultValues: { category: "", example: "" } });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page className="h-screen overflow-y-auto">
      <Dialog>
        <DialogTrigger>
          <Button>Trigger</Button>
        </DialogTrigger>
        <DialogContentBasic>
          <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                name="category"
                rules={{ required: "Please choose a business category" }}
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel>Business Category:</FormLabel>
                      <BusinessCategoryComboBox {...field} />
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <Button type="submit">Submit</Button>
            </form>
          </Form>
        </DialogContentBasic>
      </Dialog>
    </Page>
  );
}

DashboardLayoutWrapper(ComboboxDemo);

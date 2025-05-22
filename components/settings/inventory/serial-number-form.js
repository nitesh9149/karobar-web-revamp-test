import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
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
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useTranslation } from "@/lib/next-i18next";

function useCustomFieldSchema() {
  const { t } = useTranslation();
  return z.object({
    serialNumber: z.string().min(1, { message: t("serialNumberIsRequired") }),
  });
}

export const SerialNumberForm = ({ number, onChange }) => {
  const { t } = useTranslation();
  const customFieldSchema = useCustomFieldSchema();

  const form = useForm({
    resolver: zodResolver(customFieldSchema),
    defaultValues: {
      serialNumber: number || "",
    },
  });

  function onSubmit(values) {
    onChange(values.serialNumber);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="px-6 py-5">
          <FormField
            control={form.control}
            name="serialNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("serialNumber")}</FormLabel>
                <FormControl>
                  <Input placeholder="enterSerialNumber" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooter className="border-t-2 border-t-soft gap-4 py-4 px-6">
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <Button type="submit">{t("save")}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthorizedSignature } from "../my-account/authorized-signature";
import { useUpdateBusinessInfo } from "@/query-mutations/business";

const UploadSignatureDialogContent = ({ title, children, ...props }) => {
  return (
    <DialogContentBordered className="max-w-[600px]" title={title} {...props}>
      {children}
    </DialogContentBordered>
  );
};

const uploadSignatureSchema = z.object({
  signature: z.any().optional(),
  showOnInvoice: z.boolean().default(false).optional(),
});

const UploadSignatureForm = ({
  initialvalues,
  onClose,
  updateInvoiceSetting,
  ...props
}) => {
  const form = useForm({
    resolver: zodResolver(uploadSignatureSchema),
    defaultValues: {
      signature: initialvalues?.signature || "",
      showOnInvoice: initialvalues?.showOnInvoice || false,
    },
  });

  const { mutate, isPending } = useUpdateBusinessInfo({
    onSuccess: () => {
      onClose();
    },
  });

  // const { setInvoiceSettings } = useInvoiceSettings();

  function onSubmit(values) {
    const { signature, showOnInvoice } = values;
    updateInvoiceSetting({
      showSignatureOnInvoice: showOnInvoice,
    });
    const formData = new FormData();
    formData.append("signature", signature);
    mutate(formData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="signature"
              render={({ field }) => (
                <FormItem>
                  <AuthorizedSignature
                    className="bg-transparent sm:w-full h-[150px]"
                    onRemove={() => field.onChange("")}
                    {...field}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="showOnInvoice"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-3">
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel>Show Signature on Invoice</FormLabel>
                  </div>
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
  );
};

export { UploadSignatureDialogContent, UploadSignatureForm };

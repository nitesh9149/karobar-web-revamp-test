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
import { AuthorizedSignature } from "../../../features/user/components/authorized-signature";
import { useUpdateBusinessInfo } from "@/features/business/queries-mutations";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const UploadSignatureDialogContent = ({ title, children, ...props }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      className="max-w-[600px]"
      title={t(title)}
      {...props}
    >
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
  mutate,
  ...props
}) => {
  const { t } = useTranslation();
  const business = useBusinessStore((state) => state.business);

  const form = useForm({
    resolver: zodResolver(uploadSignatureSchema),
    defaultValues: {
      showOnInvoice: initialvalues?.showOnInvoice || false,
      signature: business?.signature ? { preview: business.signature } : "",
    },
  });

  const { mutate: updateBusinessInfo, isPending } = useUpdateBusinessInfo({
    onSuccess: () => {
      form.reset();
    },
  });

  function onSubmit(values) {
    const { signature, showOnInvoice } = values;

    const properties = {};

    if (!business.signature && signature) {
      properties["createSignature"] = true;
    } else if (business.signature && signature) {
      properties["changeSignature"] = true;
    } else if (business.signature && signature === "") {
      properties["deleteSignature"] = true;
    }

    mixpanel.trackInvoiceSettings({
      ...properties,
      showSignature:
        initialvalues.showOnInvoice !== showOnInvoice ? showOnInvoice : null,
    });

    updateInvoiceSetting({ showSignatureOnInvoice: showOnInvoice });
    mutate({ meta: { show_signature_on_invoice: showOnInvoice } });

    const formData = new FormData();

    if (signature === "") {
      formData.append("signature", "");
    }

    if (typeof signature === "object" && signature?.type) {
      formData.append("signature", signature);
    }

    formData.append("idx", business.idx);

    updateBusinessInfo(formData);
    onClose();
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
                    value={field.value}
                    onChange={field.onChange}
                    onRemove={() => field.onChange("")}
                    className="bg-transparent sm:w-full h-[150px]"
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
                    <FormLabel>{t("showSignatureOnInvoice")}</FormLabel>
                  </div>
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader disabledAndLoading={isPending} type="submit">
            {t("save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

export { UploadSignatureDialogContent, UploadSignatureForm };

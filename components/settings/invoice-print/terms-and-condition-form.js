import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/text-area";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const TermsAndConditionsDialogContent = ({ title, children, ...props }) => {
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

const TermsAndConditionsForm = ({
  initialvalues,
  mutate,
  updateInvoiceSetting,
  ...props
}) => {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(
      z.object({
        terms: z
          .string()
          .max(500, { message: t("termsAndConditionsLimit", { limit: 500 }) })
          .optional(),
        showOnInvoice: z.boolean().default(false).optional(),
      }),
    ),
    defaultValues: {
      terms: initialvalues?.terms || "",
      showOnInvoice: initialvalues?.showOnInvoice || false,
    },
  });

  function onSubmit(values) {
    const { terms, showOnInvoice } = values;

    mixpanel.trackInvoiceSettings({
      showTermsAndConditions:
        initialvalues?.showOnInvoice !== showOnInvoice ? showOnInvoice : null,
      changeTermsAndConditionsMessage:
        initialvalues?.terms !== terms ? terms != null : null,
    });

    updateInvoiceSetting({
      termsAndConditions: terms,
      showTermsAndConditionOnInvoice: showOnInvoice,
    });

    mutate({
      meta: {
        terms_and_conditions: terms,
        show_terms_and_condition_on_invoice: showOnInvoice,
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("termsAndConditions")}</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      maxLength="500"
                      intent="transparent"
                      placeholder={`${t("enterTermsAndConditions")}...`}
                      {...field}
                    />
                  </FormControl>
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
                    <FormLabel>
                      {t("showTermsAndConditioinsOnInvoice")}
                    </FormLabel>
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
          <DialogClose asChild>
            <Button disabled={false} type="submit">
              {t("save")}
            </Button>
          </DialogClose>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

export { TermsAndConditionsDialogContent, TermsAndConditionsForm };

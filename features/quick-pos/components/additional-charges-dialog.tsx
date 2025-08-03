import { PlusIcon, TrashFillIcon, TrashIconRed } from "@/components/icons";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/next-i18next";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

const AdditionalChargesDialog = ({
  children,
  isEditMode = false,
  action = ({}) => {},
  charges,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const formCharges = useForm({
    defaultValues: {
      charges: charges || [{ title: "", charge: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    name: "charges",
    control: formCharges.control,
  });

  function onSubmit(values) {
    const filteredCharges =
      values?.charges?.filter((charge) => charge.title || charge.charge) || [];

    if (
      filteredCharges?.some((charge) => !Number(charge.charge) || !charge.title)
    ) {
      toast({
        intent: "destructiveOutline",
        title: t("pleaseEnterChargesDetails"),
      });
      return;
    }

    action(filteredCharges || []);
    setOpen(false);
  }
  function removeField() {
    formCharges.reset({
      charges: [{ title: "", charge: "" }],
    });
    action([]);
    setOpen(false);
  }

  useEffect(() => {
    if (!charges) {
      formCharges.reset({
        charges: [{ title: "", charge: "" }],
      });
    }
  }, [charges, formCharges, open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) {
          formCharges.reset({
            charges: charges || [],
          });
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="applyAdditionalCharges"
        className="max-w-[480px]"
      >
        <div>
          <Form {...formCharges}>
            <form
              onSubmit={(e) => {
                e.stopPropagation();
                formCharges.handleSubmit(onSubmit)(e);
              }}
            >
              <DialogContentBorderedScrollableArea className="space-y-4">
                {fields.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {fields.map((field, index) => (
                      <li key={field.id}>
                        <FormField
                          control={formCharges.control}
                          name={`charges.${index}`}
                          render={({ field: { value, onChange } }) => (
                            <FormItem>
                              <FormControl>
                                <div className="flex items-center gap-2">
                                  <Input
                                    className="flex-grow"
                                    intent="transparent"
                                    value={value.title}
                                    autoFocus
                                    maxLength={100}
                                    onChange={(event) =>
                                      onChange({
                                        ...value,
                                        title: event.target.value,
                                      })
                                    }
                                    placeholder="enterChargeName"
                                  />
                                  <div className="w-[130px] flex-shrink-0">
                                    <InputWithCurrencyPrefix
                                      value={value.charge}
                                      intent="transparent"
                                      onChange={(amountValue) => {
                                        onChange({
                                          ...value,
                                          charge: amountValue,
                                        });
                                      }}
                                    />
                                  </div>
                                  <IconButton
                                    onClick={() => {
                                      remove(index);
                                    }}
                                    size="1"
                                    intent="ghost"
                                  >
                                    <TrashFillIcon />
                                  </IconButton>
                                </div>
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {!fields.length && (
                  <Button
                    onClick={() => {
                      append({ title: "", charge: "" });
                    }}
                    iconStart={PlusIcon}
                    className="flex-shrink-0 p-0"
                    intent="plain"
                  >
                    {t("addCharges")}
                  </Button>
                )}
                {fields.length > 0 && (
                  <Button
                    onClick={() => {
                      append({ title: "", charge: "" });
                    }}
                    className="flex-shrink-0 p-0"
                    iconStart={PlusIcon}
                    intent="plain"
                  >
                    {t("addMoreChanges")}
                  </Button>
                )}
                <DialogFooterBordered
                  className={cn(isEditMode ? "justify-between" : "justify-end")}
                >
                  {isEditMode && (
                    <Button
                      intent="ghost"
                      onClick={removeField}
                      iconStart={TrashIconRed}
                      className="text-error"
                    >
                      {t("remove")}
                    </Button>
                  )}
                  <div className="flex items-center gap-3">
                    <DialogClose asChild>
                      <Button intent="outline">{t("cancel")}</Button>
                    </DialogClose>
                    <Button type="submit">{t("applyCharges")}</Button>
                  </div>
                </DialogFooterBordered>
              </DialogContentBorderedScrollableArea>
            </form>
          </Form>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};
export { AdditionalChargesDialog };

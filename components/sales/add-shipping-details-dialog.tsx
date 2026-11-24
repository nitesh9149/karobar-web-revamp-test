import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { useTranslation } from "@/lib/next-i18next";
import { Button, ButtonWithLoader } from "../ui/button";
import { useState } from "react";

const CONTACT_NUMBER_MIN_LENGTH = 7;

const AddShippingDetailsDialog = ({
  children,
  onSuccess,
  defaultValues = undefined,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  function onSuccessForm(values) {
    onSuccess?.(values);
    setOpenDialog(false);
  }
  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="Add Shipping Details">
        <div>
          <AddShippingDetailsForm
            onSuccessForm={onSuccessForm}
            defaultValues={defaultValues}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const AddShippingDetailsForm = ({ onSuccessForm, defaultValues }) => {
  const { t } = useTranslation();
  const form = useForm({
    defaultValues: defaultValues ?? {
      shippingAddress: "",
      vehicleNumber: "",
      driverName: "",
      contactNumber: "",
    },
  });

  // Save stays off until at least one field holds a real value, so a blank or
  // whitespace-only form cannot be saved.
  const hasShippingDetails = Object.values(form.watch() ?? {}).some((value) =>
    String(value ?? "").trim(),
  );

  function onSubmit(values) {
    // also strips spaces from a number saved before spaces were blocked
    onSuccessForm({
      ...values,
      contactNumber: String(values.contactNumber ?? "").replace(/\s/g, ""),
    });
  }
  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.stopPropagation();
          form.handleSubmit(onSubmit)(e);
        }}
      >
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="shippingAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("shippingAddress")}</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="enterShippingAddress"
                      autoComplete="off"
                      maxLength={150}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="vehicleNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("vehicleNumber")}</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="enterVehicleNumber"
                        autoComplete="off"
                        maxLength={30}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="driverName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("driverName")}</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="enterDriverName"
                        autoComplete="off"
                        maxLength={50}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="contactNumber"
              // the API rejects a contact number shorter than 7 characters
              rules={{
                validate: (value) => {
                  const contactNumber = String(value ?? "").replace(/\s/g, "");
                  return (
                    !contactNumber ||
                    contactNumber.length >= CONTACT_NUMBER_MIN_LENGTH ||
                    t("pleaseEnterValidPhone")
                  );
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("contactNumber")}</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="enterContactNumber"
                      autoComplete="off"
                      maxLength={15}
                      {...field}
                      // digits and "+" only: the API counts spaces against
                      // the number, so a spaced number fails on save
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/[^0-9+]/g, ""))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            intent="primary"
            type="submit"
            disabled={!hasShippingDetails}
          >
            {t("save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

export default AddShippingDetailsDialog;

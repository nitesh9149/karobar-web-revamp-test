import React, { Fragment, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { LogoutIcon } from "@/components/icons";
import { z } from "zod";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { BodyMd } from "@/components/ui/typography";
import { useToast } from "@/hooks/use-toast";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { Dialog, DialogContentBasic } from "@/components/ui/dialog";
import { OtpContainer } from "./otp-container";
import { capitalize } from "@/utils";
import { useUserCountry } from "@/hooks/use-user-country";
import { PhoneNumberWithDialCode } from "@/components/phone-number-with-dial-code";
import { ImageUpload } from "@/components/image-upload";
import { Input } from "@/components/ui/input";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useUpdateUser } from "../queries-mutations";
import { useTranslation } from "next-i18next";

const MyAccountForm = () => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const country = useUserCountry();

  const { updateUserInfo, user } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const [isOtpDialogOpen, setIsOtpDialogOpen] = useState(false);
  const allowPhoneNumberChange = !user.phoneNumber;

  const { mutate: updateUser, isPending } = useUpdateUser({
    onSuccess: (data) => {
      if (data.detail === "Phone number change OTP sent.") {
        setIsOtpDialogOpen(true);
      } else {
        updateUserInfo({
          fullName: data.full_name,
          email: data.email,
          photo: data?.photo || null,
          phoneNumber: data.phone_number,
        });

        toast({
          title: t("userInfoUpdatedSuccessfully"),
        });
      }
    },

    onError({ response }) {
      const errorObj = response?.data?.detail;

      const backendToFrontEndMap = {
        name: "fullName",
        email: "email",
        phone_number: "phoneNumber",
      };

      for (let key of Object.keys(errorObj)) {
        let message = errorObj[key][0];

        if (backendToFrontEndMap[key] === backendToFrontEndMap.phone_number) {
          message = capitalize(message);
        }

        form.setError(
          backendToFrontEndMap[key],
          {
            type: "custom",
            message: message,
          },
          { shouldFocus: true },
        );
      }

      // We can do this in top level of function body.
      // These field's will only be populated when there is
      // no error for a particular field
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(
      z.object({
        photo: z.any(),
        fullName: z
          .string()
          .trim()
          .min(1, { message: t("pleaseEnterYourFullName") }),
        phoneNumber: z
          .string()
          .regex(country.phoneNumberValidationRegex, {
            message: t("pleaseEnterValidPhone"),
          })
          .optional()
          .or(z.literal("")),
        email: z
          .string()
          .email({ message: t("enterValidEmailAddress") })
          .optional()
          .or(z.literal("")),
      }),
    ),

    defaultValues: {
      photo: user.photo || "",
      fullName: user.fullName || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
    },
  });

  function onSubmit(values) {
    const { photo, fullName, email, phoneNumber } = values;
    const formData = new FormData();
    typeof photo !== "string" && formData.append("photo", photo ?? "");
    formData.append("email", email);
    formData.append("country", country.code);
    allowPhoneNumberChange && formData.append("phone_number", phoneNumber);
    formData.append("full_name", fullName);
    updateUser(formData);
  }

  const { setValue } = form;
  const phoneNumber = form.watch("phoneNumber");

  useEffect(() => {
    setValue("phoneNumber", user.phoneNumber ?? "");
    setValue("email", user.email ?? "");
  }, [setValue, user.email, user.phoneNumber]);

  return (
    <Fragment>
      <Dialog open={isOtpDialogOpen} onOpenChange={setIsOtpDialogOpen}>
        <DialogContentBasic
          title={t("verifyOTP")}
          description={t("enterVerificationCode", {
            code: country.dialCode,
            phone: phoneNumber,
          })}
          className="p-6 max-w-md overflow-y-auto"
        >
          <OtpContainer
            phoneNumber={phoneNumber}
            afterSuccess={() => {
              setIsOtpDialogOpen(false);

              const { photo, fullName, email } = form.getValues();
              const formData = new FormData();
              typeof photo !== "string" && formData.append("photo", photo);
              formData.append("email", email);
              formData.append("country", country.code);
              formData.append("full_name", fullName);
              updateUser(formData);
            }}
          />
        </DialogContentBasic>
      </Dialog>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="bg-background border border-soft rounded-4"
        >
          <BodyMd className="font-semibold py-4 px-6">
            {t("basicInformation")}
          </BodyMd>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_110px] gap-8 p-6 border-t border-soft">
            <div className="lg:order-last">
              <FormField
                control={form.control}
                name="photo"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        type="file"
                        accept="image/*"
                        value={value}
                        placeholder={t("uploadPhoto")}
                        onChange={(file) => {
                          onChange(file);
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("yourName")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("enterYourName")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("yourPhoneNumber")}</FormLabel>
                    <FormControl>
                      <PhoneNumberWithDialCode
                        readOnly={!allowPhoneNumberChange}
                        placeholder={t("enterYourPhoneNumber")}
                        maxLength={country.phoneNumberLength}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("yourEmail")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("enterYourEmail")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="w-full flex items-center justify-between py-4 border-t border-soft px-6">
            <LogoutAlertDialog>
              <Button
                iconStart={LogoutIcon}
                intent="plainError"
                className="px-0"
              >
                {t("logOut")}
              </Button>
            </LogoutAlertDialog>

            <ButtonWithLoader
              type="submit"
              className="px-3"
              disabledAndLoading={isPending}
            >
              {t("updateAccount")}
            </ButtonWithLoader>
          </div>
        </form>
      </Form>
    </Fragment>
  );
};

export { MyAccountForm };

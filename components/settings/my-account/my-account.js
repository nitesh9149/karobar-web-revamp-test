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
} from "../../ui/form";
import { ImageUpload, Input } from "../../ui/input";
import { LogoutIcon } from "../../icons";
import { z } from "zod";
import { Button, ButtonWithLoader } from "../../ui/button";
import { BodyMd } from "@/components/ui/typography";
import { updateUserInfo } from "@/services/user";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { useMutation } from "@tanstack/react-query";
import { useSelectedCountry } from "@/context/country";
import { Dialog, DialogContentBasic } from "@/components/ui/dialog";
import { OtpContainer } from "./otp-container";
import { PhoneNumberWithPhoneCode } from "@/components/phone-number-with-phone-code";

const MyAccountForm = () => {
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();
  const { country } = useSelectedCountry();
  const [isOtpDialogOpen, setIsOtpDialogOpen] = useState(false);

  const allowPhoneNumberChange = !user.phoneNumber;

  const {
    mutate: updateUser,
    isPending,
    data,
    isSuccess,
    status,
  } = useMutation({
    mutationFn: updateUserInfo,
    onSuccess: (data) => {
      if (data.detail === "Phone number change OTP sent.") {
        setIsOtpDialogOpen(true);
      } else {
        setUserInfo({
          ...user,
          fullName: data.full_name,
          email: data.email,
          ...(data.photo ? { photo: data.photo } : {}),
          phoneNumber: data.phone_number,
        });

        toast({
          title: "User Info Updated Successfully!!",
        });
      }
    },

    onError({ response }) {
      const errorObj = response?.data?.detail;
      console.log({ errorObj });

      const backendToFrontEndMap = {
        name: "fullName",
        email: "email",
        phone_number: "phoneNumber",
      };

      for (let key of Object.keys(errorObj)) {
        console.log(backendToFrontEndMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });

        form.setError(
          backendToFrontEndMap[key],
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true }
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
          title: message || "Something went wrong",
        });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(
      z.object({
        photo: z.any(),
        fullName: z.string().min(1, { message: "Please enter your full Name" }),
        phoneNumber: z
          .string()
          .regex(country.phoneNumberValidationRegex, {
            message: "Invalid Phone Number format",
          })
          .length(country.phoneNumberLength, {
            message: `Please provide exactly ${country.phoneNumberLength} digits`,
          })
          .optional()
          .or(z.literal("")),
        email: z
          .string()
          .email({ message: "Please enter valid Email" })
          .optional()
          .or(z.literal("")),
      })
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
    typeof photo !== "string" && formData.append("photo", photo);
    formData.append("email", email);
    formData.append("country", country.code);
    allowPhoneNumberChange && formData.append("phone_number", phoneNumber);
    formData.append("full_name", fullName);
    updateUser(formData);
  }

  const phoneNumber = form.watch("phoneNumber");

  useEffect(() => {
    console.log({ userPhoneNumber: user.phoneNumber });
    form.setValue("phoneNumber", user.phoneNumber ?? "");
  }, [form, user.phoneNumber]);

  return (
    <Fragment>
      <Dialog open={isOtpDialogOpen} onOpenChange={setIsOtpDialogOpen}>
        <DialogContentBasic
          title="Verify OTP"
          description={`An OTP code has been sent to ${country.dialCode} ${phoneNumber}`}
          className="p-6 w-4/5 lg:max-w-md overflow-y-auto"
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
          <BodyMd weight="600" className="py-4 px-6">
            Basic Information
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
                        placeholder="Upload Photo"
                        value={value}
                        onChange={(file) => {
                          onChange(file);
                        }}
                        type="file"
                        accept="image/*"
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
                    <FormLabel>Your Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your Name" {...field} />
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
                    <FormLabel>Your Phone Number</FormLabel>
                    <FormControl>
                      <PhoneNumberWithPhoneCode
                        readOnly={!allowPhoneNumberChange}
                        placeholder="Enter your Phone Number"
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
                    <FormLabel>Your Email</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your Email" {...field} />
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
                Logout
              </Button>
            </LogoutAlertDialog>

            <ButtonWithLoader
              type="submit"
              className="px-3"
              disabledAndLoading={isPending}
            >
              Update Account
            </ButtonWithLoader>
          </div>
        </form>
      </Form>
    </Fragment>
  );
};

export { MyAccountForm };

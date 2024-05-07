import React from "react";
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
import { ImageUpload, InputwithIcons } from "../../ui/input";
import { CallIcon, LogoutIcon, MailIcon, PersonIcon } from "../../icons";
import { z } from "zod";
import { Button, ButtonWithLoader } from "../../ui/button";
import { BodyMd } from "@/components/ui/typography";
import { updateUserInfo } from "@/services/user";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { useMutation } from "@tanstack/react-query";
import { useSelectedCountry } from "@/context/country";

const myAccountSchema = z.object({
  photo: z.any(),
  fullName: z.string().min(1, { message: "Please enter your full Name" }),
  phoneNumber: z.string().min(1, { message: "Please enter your message" }),
  email: z.string().email({ message: "Please enter valid Email" }),
});

const MyAccount = () => {
  const { user } = useAuth();
  return <MyAccountForm key={user.phoneNumber} />;
};

const MyAccountForm = () => {
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();
  const { country } = useSelectedCountry();
  const allowPhoneNumberChange = !user.phoneNumber;

  const { mutate: updateUser, isPending } = useMutation({
    mutationFn: updateUserInfo,
    onSuccess: (data) => {
      console.log("inside updateUserInfo onSuccess callback fn", data);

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
    },

    onError({ response }) {
      const errorObj = response?.data?.detail;

      const backendToFrontEndMap = {
        name: "fullName",
        email: "email",
        phone_number: "phoneNumber",
      };

      for (let key of Object.keys(errorObj)) {
        form.setError(backendToFrontEndMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });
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
    resolver: zodResolver(myAccountSchema),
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

  return (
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
                    <InputwithIcons
                      startIcon={<PersonIcon />}
                      placeholder="Enter your Name"
                      {...field}
                    />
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
                    <InputwithIcons
                      readOnly={!allowPhoneNumberChange}
                      startIcon={<CallIcon />}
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
                    <InputwithIcons
                      startIcon={<MailIcon />}
                      placeholder="Enter your Email"
                      {...field}
                    />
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
              intent="plain"
              className="text-error"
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
  );
};

export { MyAccount };

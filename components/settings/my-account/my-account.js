"use client";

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
import { Button } from "../../ui/button";
import { BodyMd } from "@/components/ui/typography";
import { signOut, useSession } from "next-auth/react";
import { updateUserInfo } from "@/services/user";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next-nprogress-bar";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function MyAccount() {
  const { data: session } = useSession();
  return <MyAccountForm key={session?.user?.phoneNumber} />;
}

const myAccountSchema = z.object({
  photo: z.any(),
  fullName: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email({ message: "Please enter valid Email" }),
});

const MyAccountForm = () => {
  const router = useRouter();

  const { toast } = useToast();
  const { data: session, update } = useSession();
  const allowPhoneNumberChange = !session?.user?.phoneNumber;
  console.log({ allowPhoneNumberChange, session });

  const form = useForm({
    resolver: zodResolver(myAccountSchema),
    defaultValues: {
      photo: session?.user?.photo || "",
      fullName: session?.user?.name || "",
      email: session?.user?.email || "",
      phoneNumber: session?.user?.phoneNumber || "",
    },
  });

  async function onSubmit(values) {
    try {
      const { photo, fullName, email, phoneNumber } = values;

      const formData = new FormData();
      typeof photo !== "string" && formData.append("photo", photo);
      formData.append("email", email);
      allowPhoneNumberChange && formData.append("phone_number", phoneNumber);
      formData.append("full_name", fullName);

      const response = await updateUserInfo(formData);

      await update({
        ...session,
        user: {
          ...session.user,
          name: response.name,
          email: response.email,
          ...(response.photo ? { photo: response.photo } : {}),
          phoneNumber: phoneNumber,
        },
      });

      toast({
        title: "User Info Updated Successfully!!",
      });
    } catch (error) {
      const message =
        error?.response?.data?.phone_number?.[0] ??
        error?.response?.data?.non_field_errors?.[0] ??
        error?.response?.data?.field_errors?.[0] ??
        error?.response?.data?.message ??
        error.message ??
        "Update fail";

      console.log({ message });

      toast({
        intent: "destructiveOutline",
        title: message,
      });
    }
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
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                iconStart={LogoutIcon}
                intent="plain"
                className="text-error"
              >
                Logout
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContentBasic
              title="Logout?"
              description="Are you sure you want to logout?"
            >
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button size="2" intent="outline">
                    Cancel
                  </Button>
                </AlertDialogCancel>
                <Button
                  onClick={async () => {
                    await signOut({
                      redirect: false,
                    });
                    router.push("/");
                  }}
                  size="2"
                  intent="danger"
                >
                  Logout
                </Button>
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>

          <Button
            type="submit"
            disabledAndLoading={form.formState.isSubmitting}
            className="px-3"
          >
            Update Account
          </Button>
        </div>
      </form>
    </Form>
  );
};

export { MyAccount };

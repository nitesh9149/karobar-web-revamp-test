import { Fragment } from "react";
import Image from "next/image";
import { Button, ButtonWithLoader } from "../ui/button";
import { DialogClose, DialogFooter } from "../ui/dialog";
import { BodyMd, HeadingLg } from "../ui/typography";
import { PhoneNumberInput } from "../ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useToast } from "@/hooks/use-toast";
import { useRequestCallback } from "@/query-mutations/support";
import { useAuth } from "@/context/auth";

export const RequestCallbackForm = () => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });
  const { toast } = useToast();
  const requestCallbackMutation = useRequestCallback({
    onSuccess: () => {
      toast({
        intent: "successOutline",
        title: "Request Submitted!",
      });
    },
    onError: (error) => {
      if (error?.response?.data?.detail) {
        toast({
          intent: "destructiveOutline",
          title: error?.response?.data?.detail || "Something went wrong",
        });
      } else {
        form.setError("phoneNumber", {
          message: error?.response?.data?.phone_number[0],
          type: "custom",
        });
      }
    },
  });

  const { user } = useAuth();

  function onSubmit(data) {
    requestCallbackMutation.mutate({
      phone_number: user?.country.phoneNumberCode + data.phoneNumber,
    });
  }
  return (
    <Fragment>
      <div className="flex flex-col justify-center items-center text-center pb-4">
        <Image
          alt="Request a Callback"
          width={226}
          height={226}
          src="/img/callback.png"
        />
        <HeadingLg className="pb-1.5">
          {requestCallbackMutation.isSuccess
            ? "Thank you for reaching out!"
            : "Need to talk in a call?"}
        </HeadingLg>
        <BodyMd className="text-default-secondary">
          {requestCallbackMutation.isSuccess
            ? "Our team will get back to you promptly to address and resolve your concerns."
            : "You can request a callback and our team will call you back soon."}
        </BodyMd>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {!requestCallbackMutation.isSuccess && (
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Phone Number</FormLabel>
                  <FormControl>
                    <PhoneNumberInput
                      startIcon={user?.country.phoneNumberCode}
                      className="pl-[57px]"
                      startIconClassName="text-default"
                      intent="transparent"
                      placeholder="Enter your phone number"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          <DialogFooter className="justify-center sm:justify-center md:justify-center">
            {requestCallbackMutation.isSuccess ? (
              <DialogClose asChild>
                <Button className="w-full" intent="outline">
                  <span>Close</span>
                </Button>
              </DialogClose>
            ) : (
              <ButtonWithLoader
                disabledAndLoading={requestCallbackMutation.isPending}
                type="submit"
                className="w-full"
                intent="primary"
              >
                <span>Request a Callback</span>
              </ButtonWithLoader>
            )}
          </DialogFooter>
        </form>
      </Form>
    </Fragment>
  );
};
const callbackSchema = z.object({
  phoneNumber: z.coerce.string().min(1, {
    message: "Please enter your phone number",
  }),
});

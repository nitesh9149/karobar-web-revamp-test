import { Fragment } from "react";
import Image from "next/image";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { PhoneNumberInput } from "@/components/ui/input";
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
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useRequestCallback } from "@/features/support/queries-mutations";
import { useUserStore } from "@/stores/user";

export const RequestCallbackForm = () => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });

  const { toast } = useToast();

  const requestCallbackMutation = useRequestCallback({
    onError: (error) => {
      if (error?.response?.data?.detail?.phone_number) {
        form.setError("phoneNumber", {
          message: error?.response?.data?.detail?.phone_number?.[0],
          type: "custom",
        });
      } else {
        toast({
          intent: "destructiveOutline",
          title: error?.response?.data?.detail || "Something went wrong",
        });
      }
    },
  });

  const user = useUserStore((state) => state.user);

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
            ? "Thank you for your interest!"
            : "Need to talk in a call?"}
        </HeadingLg>
        <BodyMd className="text-default-secondary">
          {requestCallbackMutation.isSuccess
            ? "Our team will reachout to you soon."
            : "You can request a callback, and our team will contact you soon."}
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

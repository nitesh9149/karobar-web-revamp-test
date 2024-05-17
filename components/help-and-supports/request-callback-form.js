import { Fragment, useState } from "react";
import Image from "next/image";
import { Button, ButtonWithLoader } from "../ui/button";
import { DialogClose, DialogFooter } from "../ui/dialog";
import { BodyMd, HeadingLg } from "../ui/typography";
import { Input } from "../ui/input";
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
import { authAxios } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export const RequestCallbackForm = () => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });
  const { toast } = useToast();
  const mutation = useMutation({
    mutationFn: async ({ phoneNumber }) => {
      let res = await authAxios.post("/support/callback-requests/", {
        phone_number: phoneNumber,
      });
      return res.data;
    },
    onSuccess: () => {
      toast({
        intent: "successOutline",
        title: "Request Submitted!",
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });

  function onSubmit(data) {
    mutation.mutate(data);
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
          {mutation.isSuccess
            ? "Thank you for reaching out!"
            : "Need to talk in a call?"}
        </HeadingLg>
        <BodyMd className="text-default-secondary">
          {mutation.isSuccess
            ? "Our team will get back to you promptly to address and resolve your concerns."
            : "You can request a callback and our team will call you back soon."}
        </BodyMd>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {!mutation.isSuccess && (
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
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
            {mutation.isSuccess ? (
              <DialogClose asChild>
                <Button className="w-full" intent="outline">
                  <span>Close</span>
                </Button>
              </DialogClose>
            ) : (
              <ButtonWithLoader
                disabledAndLoading={mutation.isPending}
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
  phoneNumber: z.coerce
    .number({
      invalid_type_error: "Phone number must be a valid number",
    })
    .min(1, {
      message: "Please enter your phone number",
    }),
});

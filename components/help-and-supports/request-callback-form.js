import { Fragment } from "react";
import Image from "next/image";
import { Button } from "../ui/button";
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

export const RequestCallbackForm = () => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });
  let isFormSubmitted = form.formState.isSubmitted;
  function onSubmit(values) {
    console.log("val", values);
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
          {isFormSubmitted
            ? "Thank you for reaching out!"
            : "Need to talk in a call?"}
        </HeadingLg>
        <BodyMd className="text-default-secondary">
          {isFormSubmitted
            ? "Our team will get back to you promptly to address and resolve your concerns."
            : "You can request a callback and our team will call you back soon."}
        </BodyMd>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {!isFormSubmitted && (
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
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
            {isFormSubmitted ? (
              <DialogClose asChild>
                <Button className="w-full" intent="outline">
                  <span>Close</span>
                </Button>
              </DialogClose>
            ) : (
              <Button type="submit" className="w-full" intent="primary">
                <span>Request a Callback</span>
              </Button>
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

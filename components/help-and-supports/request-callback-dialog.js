import Image from "next/image";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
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
import { BodyMd, HeadingLg } from "../ui/typography";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "../ui/input";
import { useState } from "react";

function RequestCallbackDialog({ children }) {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });
  function handleDialogState(value) {
    if (value) {
      setFormSubmitted(false);
    }
  }
  function onSubmit(values) {
    console.log("val", values);
    setFormSubmitted(true);
    form.reset();
  }
  return (
    <Dialog onOpenChange={handleDialogState}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <div className="flex flex-col justify-center items-center text-center pb-4">
          <Image
            alt="Request a Callback"
            width={226}
            height={226}
            src="/img/callback.png"
          />
          <HeadingLg className="pb-1.5">
            {formSubmitted
              ? "Thank you for reaching out!"
              : "Need to talk in a call?"}
          </HeadingLg>
          <BodyMd className="text-default-secondary">
            {formSubmitted
              ? "Our team will get back to you promptly to address and resolve your concerns."
              : "You can request a callback and our team will call you back soon."}
          </BodyMd>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {!formSubmitted && (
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
              {formSubmitted ? (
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
      </DialogContent>
    </Dialog>
  );
}
const callbackSchema = z.object({
  phoneNumber: z.coerce
    .number({
      invalid_type_error: "Phone number must be a valid number",
    })
    .min(1, {
      message: "Please enter your phone number",
    }),
});
export { RequestCallbackDialog };

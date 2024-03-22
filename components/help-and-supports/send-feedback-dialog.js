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
import { Textarea } from "../ui/text-area";
import CustomUpload from "../custom-upload";
import { MultiImageUpload } from "../multi-image-upload";

function SendFeedbackDialog({ children }) {
  const [viewImageUpload, setViewImageUpload] = useState(false);
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      phoneNumber: "",
      images: [],
    },
  });
  function onSubmit(values) {
    console.log("val", values);
    form.reset();
    setViewImageUpload(false);
  }
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <div className="flex flex-col justify-center items-center text-center pb-4">
          <Image
            alt="Send us Feedback"
            width={226}
            height={226}
            src="/img/feedback.png"
          />
          <HeadingLg className="pb-1.5">Send us your feedback</HeadingLg>
          <BodyMd className="text-default-secondary">
            Your suggestions will help us improve our app even more, please
            provide us your feedback.
          </BodyMd>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Feedback</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write your feedback..."
                      rows="4"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!viewImageUpload ? (
              <Button
                onClick={() => setViewImageUpload(true)}
                intent="ghost"
                className="text-primary font-normal p-0 hover:bg-transparent active:bg-transparent mt-4"
              >
                <span className="material-symbols-outlined">
                  add_photo_alternate
                </span>
                Attach Screenshot
              </Button>
            ) : (
              <div className="mt-4">
                <FormField
                  control={form.control}
                  name="images"
                  render={({ field: { value, onChange, ...rest } }) => (
                    <FormItem>
                      <MultiImageUpload
                        value={value}
                        onChange={(value) => onChange(value)}
                        imageCount={3}
                      />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <DialogFooter className="justify-center sm:justify-center md:justify-center">
              <Button type="submit" className="w-full" intent="primary">
                Send Feedback
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
const callbackSchema = z.object({
  phoneNumber: z.string().min(1, { message: "Your feedback is required" }),
  images: z.array(z.any()).optional(),
});
export { SendFeedbackDialog };

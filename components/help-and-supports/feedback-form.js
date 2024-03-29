import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { Fragment, useState } from "react";
import { Textarea } from "../ui/text-area";
import { MultiImageUpload } from "../multi-image-upload";
import { DialogFooter } from "../ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

export const FeedbackForm = () => {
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
    setViewImageUpload(false);
  }
  return (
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
                  rows="3"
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
            <Fragment>
              <span className="material-symbols-outlined">
                add_photo_alternate
              </span>
              Attach Screenshot
            </Fragment>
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
  );
};
const callbackSchema = z.object({
  phoneNumber: z.string().min(1, { message: "Your feedback is required" }),
  images: z.array(z.any()).optional(),
});

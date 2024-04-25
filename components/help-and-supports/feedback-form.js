import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button, ButtonWithLoader } from "../ui/button";
import { Fragment, useState } from "react";
import { Textarea } from "../ui/text-area";
import { MultiImageUpload } from "../multi-image-upload";
import { DialogFooter } from "../ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { authAxios } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export const FeedbackForm = ({ submitSuccess }) => {
  const [viewImageUpload, setViewImageUpload] = useState(false);
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      feedback: "",
      images: [],
    },
  });
  const { toast } = useToast();
  const mutation = useMutation({
    mutationFn: async (formData) => {
      let res = await authAxios.post("/support/feedbacks/", formData, {
        "Content-type": "multipart/form-data",
      });
      return res.data;
    },
    onSuccess: () => {
      submitSuccess();
      toast({
        intent: "successOutline",
        title: "Feedback Submitted!",
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });
  async function onSubmit(data) {
    let formData = new FormData();
    formData.append("feedback", data.feedback);
    for (let i = 0; i < data.images.length; i++) {
      let file = data.images[i];
      let imageNumber = i + 1;
      formData.append("image" + imageNumber, file);
    }
    mutation.mutate(formData);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="feedback"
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
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <MultiImageUpload
                    value={value}
                    onChange={(files) => onChange([...value, ...files])}
                    onRemove={(files) => onChange(files)}
                    imageCount={3}
                  />
                </FormItem>
              )}
            />
          </div>
        )}

        <DialogFooter className="justify-center sm:justify-center md:justify-center">
          <ButtonWithLoader
            disabledAndLoading={mutation.isPending}
            type="submit"
            className="w-full"
            intent="primary"
          >
            Send Feedback
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
};
const callbackSchema = z.object({
  feedback: z.string().min(1, { message: "Your feedback is required" }),
  images: z.array(z.any()).optional(),
});

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ButtonWithLoader } from "@/components/ui/button";
import { Textarea } from "@/components/ui/text-area";
import { DialogFooter } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useSendFeedback } from "@/features/support/queries-mutations";
import { MultiImageUploadOnDeletionOrder } from "@/components/multi-image-upload";
import mixpanel from "@/lib/mixpanel";

export const FeedbackForm = ({ submitSuccess, onImagePreview }) => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      feedback: "",
      images: [null, null, null],
    },
  });
  const { toast } = useToast();

  const feedbackMutation = useSendFeedback({
    onSuccess: () => {
      toast({
        intent: "successOutline",
        title: "Thank you for sending us your feedback!",
      });
      submitSuccess();
      mixpanel.trackContactDetailsAction({ giveFeedback: true });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });

  function onSubmit(data) {
    let formData = new FormData();
    formData.append("feedback", data.feedback);
    for (let i = 0; i < data.images.length; i++) {
      let file = data.images[i];
      let imageNumber = i + 1;
      if (file) {
        formData.append("image_" + imageNumber, file);
      }
    }
    feedbackMutation.mutate(formData);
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
                  intent="transparent"
                  maxLength="400"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="mt-4">
          <FormField
            control={form.control}
            name="images"
            render={({ field: { value, onChange } }) => (
              <FormItem>
                <FormLabel>Attach Images</FormLabel>
                <MultiImageUploadOnDeletionOrder
                  imageCount={3}
                  maxSize={5242880}
                  value={value}
                  onChange={onChange}
                  onOpen={() => {
                    onImagePreview(true);
                  }}
                  onClose={() => {
                    onImagePreview(false);
                  }}
                />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter className="justify-center sm:justify-center md:justify-center">
          <ButtonWithLoader
            disabledAndLoading={feedbackMutation.isPending}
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

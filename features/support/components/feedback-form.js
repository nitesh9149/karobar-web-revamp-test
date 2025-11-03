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
import { useTranslation } from "react-i18next";

export const FeedbackForm = ({ submitSuccess, onImagePreview }) => {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(
      z.object({
        feedback: z.string().min(1, { message: t("feedbackIsRequired") }),
        images: z.array(z.any()).optional(),
      }),
    ),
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
        title: t("thankYouForSendingFeedback"),
      });
      submitSuccess();
      mixpanel.trackContactDetailsAction({ giveFeedback: true });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || t("somethingWentWrong"),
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
              <FormLabel>{t("yourFeedback")}</FormLabel>
              <FormControl>
                <Textarea
                  rows="3"
                  maxLength="400"
                  intent="transparent"
                  placeholder={`${t("writeYourFeedback")}...`}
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
                <FormLabel>{t("attachImages")}</FormLabel>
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
            {t("sendFeedback")}
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
};

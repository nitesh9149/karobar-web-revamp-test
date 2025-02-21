import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  DialogClose,
  DialogCross,
  DialogFooter,
  DialogFooterBordered,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Button, ButtonLink, ButtonWithLoader } from "./ui/button";
import { Textarea } from "./ui/text-area";
import { Fragment } from "react";
import { EmptyResultState } from "./empty-result-state";
import { MultiImageUploadOnDeletionOrder } from "./multi-image-upload";
import { useToast } from "@/hooks/use-toast";
import { useCreateTicket } from "@/features/support/queries-mutations";
import { useTranslation } from "next-i18next";

export const ContactSupportForm = ({ onImagePreview }) => {
  const { t } = useTranslation();
  const callbackSchema = useCallbackSchema();
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      subject: "",
      message: "",
      images: [null, null, null],
    },
  });

  const selectList = [
    { title: "inquiryAboutApp", value: "app_inquiry" },
    { title: "reportProblem", value: "problem" },
    { title: "provideFeedback", value: "feedback" },
    { title: "newFeatureRequest", value: "feature_request" },
    { title: "others", value: "others" },
  ];

  const { toast } = useToast();
  const mutation = useCreateTicket({
    onSuccess: (data) => {
      toast({
        intent: "successOutline",
        title: t("messageSent"),
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail ||
          error?.response?.data?.image ||
          t("somethingWentWrong"),
      });
    },
  });

  async function onSubmit(data) {
    let formData = new FormData();
    formData.append("subject", data.subject);
    formData.append("message", data.message);
    for (let i = 0; i < data.images.length; i++) {
      let file = data.images[i];
      let imageNumber = i + 1;
      if (file) {
        formData.append("image_" + imageNumber, file);
      }
    }
    mutation.mutate(formData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <DialogHeader>
          <Fragment>
            <div className="flex">
              {!mutation.isSuccess && (
                <DialogTitle>{t("contactSupport")}</DialogTitle>
              )}
              <DialogCross className="block" />
            </div>
            {!mutation.isSuccess && (
              <hr className="border-soft w-screen ml-[-24px] my-1"></hr>
            )}
          </Fragment>
          {!mutation.isSuccess ? (
            <Fragment>
              <div className="pb-6">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("subject")}</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger
                            intent="outline"
                            className="text-16 w-full h-[44px]"
                          >
                            <SelectValue placeholder={t("selectASubject")} />
                          </SelectTrigger>
                        </FormControl>

                        <SelectContent sameAsTriggerWidth>
                          {selectList.map(({ title, value }) => (
                            <SelectItemWithItemText key={value} value={value}>
                              {t(title)}
                            </SelectItemWithItemText>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="pb-6">
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("message")}</FormLabel>
                      <FormControl>
                        <Textarea
                          rows="5"
                          maxLength="400"
                          intent="transparent"
                          placeholder={`${t("writeAboutIssuesOrFeedback")}...`}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div>
                <FormField
                  control={form.control}
                  name="images"
                  render={({ field: { value, onChange } }) => (
                    <FormItem className="w-fit">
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
            </Fragment>
          ) : (
            <div>
              <EmptyResultState
                imageSrc="/img/submission.png"
                title={t("thankUForContacting")}
                description={t("yourSupoortTicketId", {
                  ticketId: mutation?.data.number,
                })}
              />
            </div>
          )}
        </DialogHeader>
        {!mutation.isSuccess ? (
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="outline">{t("cancel")}</Button>
            </DialogClose>
            <ButtonWithLoader
              type="submit"
              intent="primary"
              disabledAndLoading={mutation.isPending}
            >
              {t("submit")}
            </ButtonWithLoader>
          </DialogFooterBordered>
        ) : (
          <DialogFooter className="justify-center sm:justify-center md:justify-center pb-6">
            <DialogClose asChild>
              <ButtonLink
                intent="primary"
                size="2"
                href="/help-and-supports/support-messages"
              >
                <span>{t("viewSupportTicket")}</span>
              </ButtonLink>
            </DialogClose>

            <ButtonLink intent="outline" size="2" href="/">
              <span>{t("backToDashboard")}</span>
            </ButtonLink>
          </DialogFooter>
        )}
      </form>
    </Form>
  );
};

function useCallbackSchema() {
  const { t } = useTranslation();
  return z.object({
    subject: z.string().min(1, { message: t("subjectIsRequired") }),
    message: z.string().min(1, { message: t("messageIsRequired") }),
    images: z.array(z.any()).optional(),
  });
}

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
export const ContactSupportForm = ({ onImagePreview }) => {
  const form = useForm({
    resolver: zodResolver(callbackSchema),
    defaultValues: {
      subject: "",
      message: "",
      images: [null, null, null],
    },
  });
  const selectList = [
    { title: "Inquiry About App", value: "app_inquiry" },
    { title: "Report Problem", value: "problem" },
    { title: "Provide Feedback", value: "feedback" },
    { title: "New Feature Request", value: "feature_request" },
    { title: "Others", value: "others" },
  ];
  const { toast } = useToast();
  const mutation = useCreateTicket({
    onSuccess: (data) => {
      toast({
        intent: "successOutline",
        title: "Message Sent!",
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail ||
          error?.response?.data?.image ||
          "Something Went Wrong",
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
                <DialogTitle>Contact Support</DialogTitle>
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
                      <FormLabel>Subject</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger
                            intent="outline"
                            className="text-16 w-full h-[44px]"
                          >
                            <SelectValue placeholder="Select a subject" />
                          </SelectTrigger>
                        </FormControl>

                        <SelectContent sameAsTriggerWidth>
                          {selectList.map(({ title, value }) => (
                            <SelectItemWithItemText key={value} value={value}>
                              {title}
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
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Write down about your issues or feedback..."
                          rows="5"
                          intent="transparent"
                          maxLength="400"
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
                title="Thank you for contacting us!"
                description={
                  "Your support ticket id is " +
                  `#${mutation?.data.number}` +
                  " and we will update you soon in the support inbox."
                }
              ></EmptyResultState>
            </div>
          )}
        </DialogHeader>
        {!mutation.isSuccess ? (
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <ButtonWithLoader
              type="submit"
              intent="primary"
              disabledAndLoading={mutation.isPending}
            >
              Submit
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
                <span>View Support Ticket</span>
              </ButtonLink>
            </DialogClose>

            <ButtonLink intent="outline" size="2" href="/">
              <span>Back to Dashboard</span>
            </ButtonLink>
          </DialogFooter>
        )}
      </form>
    </Form>
  );
};
const callbackSchema = z.object({
  subject: z.string().min(1, { message: "Subject is required" }),
  message: z.string().min(1, { message: "Message is required" }),
  images: z.array(z.any()).optional(),
});

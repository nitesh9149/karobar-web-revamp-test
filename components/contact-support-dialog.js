import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button, ButtonLink } from "./ui/button";
import { PlusIcon } from "./icons";
import { BodySm } from "./ui/typography";
import { Textarea } from "./ui/text-area";
import CustomUpload from "./custom-upload";
import { useState } from "react";
import { EmptyResultState } from "./empty-result-state";
import { Form } from "./ui/form";
function ContactSupportDialog({ iconDisplay, size }) {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(undefined);
  const selectList = [
    { id: 1, title: "Inquiry About App" },
    { id: 2, title: "Report Problem" },
    { id: 3, title: "Provide Feedback" },
    { id: 4, title: "New Feature Request" },
    { id: 5, title: "Others" },
  ];
  const { register, handleSubmit } = useForm();
  function handleDialogState(value) {
    if (!value) {
      setFormSubmitted(false);
    }
  }
  function onSubmit(data) {
    console.log("data", data);
    setFormSubmitted(true);
  }
  return (
    <Dialog onOpenChange={handleDialogState}>
      <DialogTrigger asChild>
        <Button size={size} className="w-full sm:w-auto">
          {iconDisplay && <PlusIcon />}
          <span>Contact Support</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <Form>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Contact Support</DialogTitle>
              {!formSubmitted && (
                <hr className="border-soft w-screen ml-[-24px] my-1"></hr>
              )}
              {!formSubmitted ? (
                <div>
                  <div className="pb-6">
                    <BodySm className="font-medium text-default pb-1">
                      Subject
                    </BodySm>
                    <Select
                      value={selectedSubject}
                      onValueChange={setSelectedSubject}
                    >
                      <SelectTrigger
                        intent="outline"
                        className="text-16 w-full h-[44px]"
                      >
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                      <SelectContent className="w-[var(--radix-select-trigger-width)]">
                        {selectList.map(({ id, title }) => (
                          <SelectItem key={id} value={title}>
                            {title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pb-6">
                    <BodySm className="font-medium text-default pb-1">
                      Message
                    </BodySm>
                    <Textarea
                      {...register("message")}
                      className="bg-transparent resize-none"
                      placeholder="Write down about your issues or feedback... "
                    ></Textarea>
                  </div>
                  <CustomUpload />
                </div>
              ) : (
                <div>
                  <EmptyResultState
                    imageSrc="/img/submission.png"
                    title="Thank you for submission!"
                    description="Ticket ID 32321 has been successfully assigned. We'll get back to you soon."
                  ></EmptyResultState>
                </div>
              )}
            </DialogHeader>
            {!formSubmitted ? (
              <DialogFooter>
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit" intent="primary">
                  Submit
                </Button>
              </DialogFooter>
            ) : (
              <DialogFooter className="justify-center sm:justify-center md:justify-center">
                <DialogClose asChild>
                  <ButtonLink
                    intent="primary"
                    size="2"
                    href="/help-and-supports/support-messages"
                  >
                    <span>View Support Messages</span>
                  </ButtonLink>
                </DialogClose>

                <ButtonLink intent="outline" size="2" href="/">
                  <span>Back to Dashboard</span>
                </ButtonLink>
              </DialogFooter>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
export { ContactSupportDialog };

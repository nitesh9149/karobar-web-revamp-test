import { ChevronLeft } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BodyLg, BodyMd, BodySm, HeadingXl } from "@/components/ui/typography";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useBusinessStore } from "@/stores/business";
import { cn } from "@/utils";
import { useRouter } from "next/router";
import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";

function CloseFiscalYearPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [accepted, setAccepted] = useState(false);

  const business = useBusinessStore((state) => state.business);

  const form = useForm({ defaultValues: { businessName: "" } });

  function handleFormSubmit(values) {
    // const { businessName } = values;
    console.log("Form submitted with values:", values);
    // const isSame = businessName === business.name;
    // if (!isSame) return;
    // deleteBusinessMutation.mutate(business.idx);
  }

  const isFirstStep = step === 1;

  function handleBack() {
    if (step === 2) {
      setStep(1);
    } else {
      router.back();
    }
  }
  const cancelButton = (
    <Button
      size="2"
      intent="outline"
      onClick={() => router.back()}
      //   disabled={
      //     deleteBusinessMutation.isPending || deleteBusinessMutation.isSuccess
      //   }
    >
      Cancel
    </Button>
  );
  return (
    <div
      className={cn(
        "2xl:grid place-items-center bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto",
        !isFirstStep && "md:grid",
      )}
    >
      <section className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5 max-w-[600px] w-full">
        <Button
          size="2"
          intent="ghost"
          className="mb-12 px-0.5"
          iconStart={ChevronLeft}
          onClick={handleBack}
        >
          Back
        </Button>

        {isFirstStep ? (
          <Fragment>
            <hgroup className="space-y-8">
              <HeadingXl>
                Are you sure you want to close fiscal year book for{" "}
                {business.name}?
              </HeadingXl>
              <BodyMd className="font-normal text-default-secondary">
                If you choose to close book:
              </BodyMd>
            </hgroup>

            <ul className="space-y-2 pt-3 list-disc pl-6">
              {lists.map(({ title }) => (
                <li key={title} className="items-center gap-x-3 list-item">
                  <BodyMd>{title}</BodyMd>
                </li>
              ))}
            </ul>

            <BodySm className="pt-8">
              If you understand & agree, then please confirm:
            </BodySm>

            <p
              className={cn(
                "border border-soft flex items-center gap-x-4 p-4 rounded-5 mt-3",
                accepted && "bg-surface-primary border-primary",
              )}
            >
              <Checkbox
                id="termsAndCondition"
                checked={accepted}
                onCheckedChange={setAccepted}
              />
              <Label className="font-normal" htmlFor="termsAndCondition">
                I understand that closing book will archive current business &
                new profile will be created for this fiscal year.
              </Label>
            </p>

            <div className="pt-12 justify-end flex items-center gap-x-3">
              {cancelButton}
              <Button
                size="2"
                intent="primary"
                disabled={!accepted}
                onClick={() => setStep(2)}
              >
                Next
              </Button>
            </div>
          </Fragment>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)}>
              <HeadingXl>Create New Book</HeadingXl>
              <FormField
                name="businessName"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="pt-8 pb-12">
                    <FormLabel>New Profile Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your new profile name"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-end gap-x-3">
                {cancelButton}

                <ButtonWithLoader
                  size="2"
                  intent="primary"
                  type="submit"
                  //   disabled={disableDeleteAccount}
                  //   disabledAndLoading={
                  //     deleteBusinessMutation.isSuccess ||
                  //     deleteBusinessMutation.isPending
                  //   }
                >
                  Create New Book
                </ButtonWithLoader>
              </div>
            </form>
          </Form>
        )}
      </section>
    </div>
  );
}

const lists = [
  {
    title:
      "Current business profile will be archived & will only be available for read-only.",
  },
  {
    title: "You won't be able to add / edit data in closed book.",
  },
  {
    title:
      "A new business profile will be created which will copy all parties closing balance & inventory closing quantity as opening balance on new profile.",
  },
];

ProtectedLayoutWrapper(CloseFiscalYearPage);
export default CloseFiscalYearPage;

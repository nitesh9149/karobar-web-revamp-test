import { ChevronLeft } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogContentBase,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import paymentSuccessLottie from "@/public/lottie-files/payment-success.json";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BodyLg,
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import Lottie from "@/lib/lottie";
import { useBusinessStore } from "@/stores/business";
import { cn, formatDateToISOWithTime } from "@/utils";
import { useRouter } from "next/router";
import { Fragment, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Page } from "@/components/ui/page";
import {
  useBookClosureStatus,
  useCloseBook,
} from "@/features/business/queries-mutations";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { useToast } from "@/hooks/use-toast";

function CloseFiscalYearPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [accepted, setAccepted] = useState(false);
  const [isLoadingDialogOpen, setIsLoadingDialogOpen] = useState(false);
  const [isSuccessFormOpen, setIsSuccessFormOpen] = useState(false);
  const [shouldPoll, setShouldPoll] = useState(false);
  const pollCountRef = useRef(0);

  const business = useBusinessStore((state) => state.business);
  const { toast } = useToast();

  const { data: bookClosureStatus, isRefetching } = useBookClosureStatus({
    idx: business?.idx,
    enabled: shouldPoll,
    refetchInterval: 7000, // poll every 7 seconds
    refetchIntervalInBackground: false,
  });

  const {
    mutate: closeBookMutation,
    isPending,
    isSuccess,
  } = useCloseBook({
    onSuccess: () => {
      setShouldPoll(true);
    },
    onError: () => {
      setIsLoadingDialogOpen(false);
    },
  });

  const dateFormatter = useDateFormatter();
  const profileName = `${business.name} FY ${
    dateFormatter(new Date(), {
      formatStr: "yyyy MMM dd",
    }).split(" ")[0] - 1
  }/${
    dateFormatter(new Date(), {
      formatStr: "yyyy MMM dd",
    }).split(" ")[0]
  }`;

  const form = useForm({
    defaultValues: { profileName: profileName, closingDate: new Date() },
    resolver: zodResolver(fiscalYearSchema),
  });

  function handleFormSubmit(values) {
    const { profileName, closingDate } = values;
    closeBookMutation({
      profile_name: profileName,
      closing_timestamp: formatDateToISOWithTime(closingDate, false),
      idx: business?.idx,
    });
  }

  useEffect(() => {
    if (shouldPoll) {
      setIsLoadingDialogOpen(true);
    }
  }, [shouldPoll]);

  useEffect(() => {
    if (bookClosureStatus && bookClosureStatus?.is_book_closed) {
      setShouldPoll(false);
      setIsLoadingDialogOpen(false);
      setIsSuccessFormOpen(true);
    }
  }, [bookClosureStatus]);

  useEffect(() => {
    if (pollCountRef.current >= 5 && !bookClosureStatus?.is_book_closed) {
      setShouldPoll(false);
      setIsLoadingDialogOpen(false);
      toast({
        intent: "destructiveOutline",
        title: "Creating new fiscal year book failed!",
      });
    }
    if (isRefetching) {
      pollCountRef.current += 1;
    }
  }, [isRefetching, bookClosureStatus?.is_book_closed, toast]);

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
      disabled={isPending || isSuccess}
    >
      Cancel
    </Button>
  );
  return (
    <Page className="h-screen flex flex-col items-center justify-center bg-secondary overflow-y-auto scrollbar-thin">
      {isSuccessFormOpen ? (
        <FiscalYearSuccessCard profileName={form.watch("profileName")} />
      ) : (
        <div
          className={cn(
            "2xl:grid place-items-center bg-background md:bg-secondary p-10 px-6 h-full",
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
                    I understand that closing book will archive current business
                    & new profile will be created for this fiscal year.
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
                    name="profileName"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="pt-8">
                        <FormLabel>New Profile Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter your new profile name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="closingDate"
                    render={({ field }) => (
                      <FormItem className="pt-6 pb-6">
                        <FormLabel>Book Closing Date</FormLabel>
                        <DatePicker
                          date={field.value}
                          setDate={(value) => field.onChange(value)}
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="p-4 rounded-4 bg-secondary">
                    <BodyMd className="flex items-center gap-[6px] pb-2">
                      <InfoIcon />
                      Note
                    </BodyMd>
                    <BodySm>
                      Choose a date before which you want to close book. Your
                      ending balance before that date will be carried forward as
                      opening balance in new profile & all transactions after
                      that date will remain as it is.
                    </BodySm>
                  </div>
                  <div className="flex items-center justify-end gap-x-3 pt-12">
                    {cancelButton}

                    <ButtonWithLoader
                      disabledAndLoading={isPending}
                      size="2"
                      intent="primary"
                      type="submit"
                    >
                      Create New Book
                    </ButtonWithLoader>
                  </div>
                </form>
              </Form>
            )}
          </section>
          <LoadingDialog
            isLoadingDialogOpen={isLoadingDialogOpen}
            setIsLoadingDialogOpen={setIsLoadingDialogOpen}
          />
        </div>
      )}
    </Page>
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

const InfoIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 18 18"
  >
    <path
      fill="currentColor"
      d="M9 13.167q.354 0 .594-.24t.24-.594V9a.8.8 0 0 0-.24-.594.8.8 0 0 0-.594-.24.8.8 0 0 0-.594.24.8.8 0 0 0-.24.594v3.333q0 .354.24.594t.594.24M9 6.5q.354 0 .594-.24t.24-.593a.8.8 0 0 0-.24-.594.8.8 0 0 0-.594-.24.8.8 0 0 0-.594.24.8.8 0 0 0-.24.594q0 .354.24.594T9 6.5m0 10.833a8.1 8.1 0 0 1-3.25-.656 8.4 8.4 0 0 1-2.646-1.781 8.4 8.4 0 0 1-1.781-2.646A8.1 8.1 0 0 1 .667 9q0-1.73.656-3.25a8.4 8.4 0 0 1 1.781-2.646A8.4 8.4 0 0 1 5.75 1.323 8.1 8.1 0 0 1 9 .667q1.73 0 3.25.656a8.4 8.4 0 0 1 2.646 1.781 8.4 8.4 0 0 1 1.78 2.646A8.1 8.1 0 0 1 17.334 9a8.1 8.1 0 0 1-.656 3.25 8.4 8.4 0 0 1-1.781 2.646 8.4 8.4 0 0 1-2.646 1.781 8.1 8.1 0 0 1-3.25.656m0-1.666q2.79 0 4.729-1.938Q15.667 11.792 15.667 9t-1.938-4.73q-1.937-1.936-4.73-1.937-2.79 0-4.728 1.938T2.333 9q0 2.79 1.938 4.728T9 15.667"
    ></path>
  </svg>
);

const LoadingDialog = ({ isLoadingDialogOpen, setIsLoadingDialogOpen }) => {
  return (
    <AlertDialog
      open={isLoadingDialogOpen}
      onOpenChange={setIsLoadingDialogOpen}
    >
      <AlertDialogContentBase className="max-w-[748px]">
        <div className="flex gap-6 items-center">
          <span className="animate-spin w-fit">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="42"
              height="42"
              fill="none"
              viewBox="0 0 42 42"
            >
              <path
                fill="#65636D"
                fillRule="evenodd"
                d="M16.781 1.048a1.5 1.5 0 01-.971 1.878 18.336 18.336 0 00-7.951 5.069 18.505 18.505 0 00-4.408 8.37 18.58 18.58 0 00.295 9.466 18.487 18.487 0 004.92 8.075 18.318 18.318 0 008.25 4.558c3.098.772 6.342.717 9.412-.158 3.07-.875 5.86-2.54 8.095-4.832a18.496 18.496 0 004.65-8.236 1.487 1.487 0 011.817-1.067c.795.21 1.27 1.03 1.06 1.83a21.494 21.494 0 01-5.403 9.57 21.299 21.299 0 01-9.408 5.616 21.196 21.196 0 01-10.937.184 21.288 21.288 0 01-9.59-5.297A21.485 21.485 0 01.896 26.69a21.593 21.593 0 01-.343-11.003 21.506 21.506 0 015.123-9.726A21.31 21.31 0 0114.915.07c.784-.249 1.62.189 1.866.978z"
                clipRule="evenodd"
              ></path>
            </svg>
          </span>
          <div>
            <HeadingMd>Creating New Fiscal Year Book</HeadingMd>
            <BodyMd>
              Please wait while we close the old book & create new business
              profile with balance carried forward. This may take some time,
              please don&apos;t close the tab.
            </BodyMd>
          </div>
        </div>
      </AlertDialogContentBase>
    </AlertDialog>
  );
};

const FiscalYearSuccessCard = ({ profileName }) => {
  return (
    <Card className="w-[600px] shadow-2 border-none p-8">
      <CardBody className="items-center text-center p-4">
        <Lottie
          loop={false}
          animationData={paymentSuccessLottie}
          className="w-[220px] h-[220px] mx-auto -my-4"
        />
        <HeadingLg>New Fiscal Year Book Created Successfully 🎉</HeadingLg>
        <BodyMd className="text-default-secondary">
          Your new book &quot;{profileName}&quot; is now ready to use. All your
          parties & inventory data are carried forward with your ending
          balances.
        </BodyMd>
        <div className="flex flex-col items-center gap-4 pt-6">
          <Button
            className="w-[346px]"
            intent="primary"
            onClick={() => {
              Cookies.remove(BUSINESS_IDX);
              window.location.reload();
            }}
          >
            Go to Home
          </Button>
          <Button
            onClick={() => (window.location.href = "/")}
            className="w-[346px]"
            intent="outline"
          >
            View Archived Business
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};

const fiscalYearSchema = z.object({
  profileName: z
    .string()
    .trim()
    .min(1, { message: "Please enter new profile name" })
    .max(100, { message: "Profile name must be less than 100 characters." }),
  closingDate: z.coerce
    .date()
    .optional()
    .default(() => new Date()),
});

ProtectedLayoutWrapper(CloseFiscalYearPage);
export default CloseFiscalYearPage;

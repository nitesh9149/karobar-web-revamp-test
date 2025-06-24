import { ChevronLeft } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogContentBase,
} from "@/components/ui/alert-dialog";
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
import {
  BodyMd,
  BodySm,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { BUSINESS_IDX } from "@/data/constants";
import {
  useArchiveBusinesss,
  useBookClosureStatus,
} from "@/features/business/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useBusinessStore } from "@/stores/business";
import { cn } from "@/utils";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { Fragment, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

function ArchiveBusinessPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [accepted, setAccepted] = useState(false);
  const [isLoadingDialogOpen, setIsLoadingDialogOpen] = useState(false);
  const [shouldPoll, setShouldPoll] = useState(false);
  const pollCountRef = useRef(0);

  const business = useBusinessStore((state) => state.business);

  const { toast } = useToast();

  const { data: bookClosureStatus, isRefetching } = useBookClosureStatus({
    idx: business?.idx,
    enabled: shouldPoll,
    refetchInterval: 5000, // poll every 3 seconds
    refetchIntervalInBackground: false,
  });

  const {
    mutate: archiveBusinessMutation,
    isPending,
    isSuccess,
  } = useArchiveBusinesss({
    onSuccess: () => {
      setShouldPoll(true);
    },
    onError: () => {
      setIsLoadingDialogOpen(false);
    },
  });
  const form = useForm({ defaultValues: { businessName: "" } });

  function handleFormSubmit() {
    archiveBusinessMutation(business?.idx);
  }

  function handleBack() {
    if (step === 2) {
      setStep(1);
    } else {
      router.back();
    }
  }

  useEffect(() => {
    if (shouldPoll) {
      setIsLoadingDialogOpen(true);
    }
  }, [shouldPoll]);

  useEffect(() => {
    if (bookClosureStatus && bookClosureStatus?.is_archived) {
      setShouldPoll(false);
      setIsLoadingDialogOpen(false);
      toast({
        intent: "successOutline",
        title: "Business archived successfully!",
      });
      Cookies.remove(BUSINESS_IDX);
      window.location.reload();
    }
  }, [bookClosureStatus]);

  useEffect(() => {
    if (pollCountRef.current >= 5 && !bookClosureStatus?.is_book_closed) {
      setShouldPoll(false);
      setIsLoadingDialogOpen(false);
      toast({
        intent: "destructiveOutline",
        title: "Business archive failed!",
      });
    }
    if (isRefetching) {
      pollCountRef.current += 1;
    }
  }, [isRefetching, bookClosureStatus?.is_book_closed, toast]);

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
  const isFirstStep = step === 1;
  const disableArchiveAccount = business.name !== form.watch("businessName");
  return (
    <div
      className={cn(
        "2xl:grid place-items-center bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto",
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
                Are you sure you want to archive business {business.name}?
              </HeadingXl>
              <BodyMd className="font-normal text-default-secondary">
                If you proceed:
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
                I understand that archiving business will convert it into
                read-only mode.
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
              <HeadingXl>Confirm Archive Business</HeadingXl>
              <FormField
                name="businessName"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="pt-8 pb-12">
                    <FormLabel>
                      To confirm, type “{business.name}” in the box below
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter you business name" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-end gap-x-3">
                {cancelButton}

                <ButtonWithLoader
                  type="submit"
                  disabledAndLoading={isSuccess || isPending}
                  size="2"
                  intent="primary"
                  disabled={disableArchiveAccount}
                >
                  Archive Business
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
  );
}

const lists = [
  {
    title:
      "Current business profile will be archived & will only be available for read-only.",
  },
  {
    title: "You won't be able to add / edit data in archived profile.",
  },
];

const LoadingDialog = ({ isLoadingDialogOpen, setIsLoadingDialogOpen }) => {
  return (
    <AlertDialog
      open={isLoadingDialogOpen}
      onOpenChange={setIsLoadingDialogOpen}
    >
      <AlertDialogContentBase className="max-w-[577px]">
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
            <HeadingMd>Archiving your Business…</HeadingMd>
            <BodyMd>
              Please wait while we load your archived business data in read-only
              mode.
            </BodyMd>
          </div>
        </div>
      </AlertDialogContentBase>
    </AlertDialog>
  );
};

ProtectedLayoutWrapper(ArchiveBusinessPage);
export default ArchiveBusinessPage;

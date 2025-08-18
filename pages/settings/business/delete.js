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
import { region } from "@/config/region";
import { useDeleteBusiness } from "@/features/business/queries-mutations";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { cn } from "@/utils";
import { useRouter } from "next/router";
import React, { Fragment, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

function DeleteBusinessPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [accepted, setAccepted] = useState(false);

  const business = useBusinessStore((state) => state.business);
  const form = useForm({ defaultValues: { businessName: "" } });

  const lists = useLists();
  const deleteBusinessMutation = useDeleteBusiness();

  function handleBack() {
    if (step === 2) {
      setStep(1);
    } else {
      router.back();
    }
  }

  function handleFormSubmit(values) {
    const { businessName } = values;
    const isSame = businessName === business.name;
    if (!isSame) return;
    deleteBusinessMutation.mutate(business.idx);
  }

  // There are the values derived from our state
  const isFirstStep = step === 1;
  const disableDeleteAccount = business.name !== form.watch("businessName");

  const cancelButton = (
    <Button
      size="2"
      intent="dangerOutline"
      onClick={() => router.back()}
      disabled={
        deleteBusinessMutation.isPending || deleteBusinessMutation.isSuccess
      }
    >
      {t("cancel")}
    </Button>
  );

  if (!region.enableAccountDeletion) return;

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
          className="mb-6 px-0.5"
          iconStart={ChevronLeft}
          onClick={handleBack}
        >
          {t("back")}
        </Button>

        {isFirstStep ? (
          <Fragment>
            <div className="pb-5">
              <hgroup className="space-y-2">
                <HeadingXl>
                  {t("areYouSureYouWantToDeleteBusinessFill", {
                    name: business.name,
                  })}
                </HeadingXl>
                <BodyLg className="font-normal text-default-secondary">
                  {t(
                    business.isPersonalFinance
                      ? "ifYouChooseToDeleteYourProfile"
                      : "ifYouChooseToDeleteYourBusiness",
                  )}
                </BodyLg>
              </hgroup>

              <ul className="space-y-6 pt-8">
                {lists.map(({ title, icon }) => (
                  <li key={title} className="flex items-center gap-x-3 ">
                    <div className="text-icon-active w-10 h-10 bg-surface flex items-center rounded-4 overflow-hidden justify-center">
                      {icon}
                    </div>
                    <BodyMd>{title}</BodyMd>
                  </li>
                ))}
              </ul>
            </div>

            <BodySm className="py-5 border-t border-soft">
              {t(
                business.isPersonalFinance
                  ? "sureAboutDeletingProfileConfirmByCheckingBox"
                  : "sureAboutDeletingBusinessConfirmByCheckingBox",
              )}
            </BodySm>

            <p
              className={cn(
                "border border-soft flex items-center gap-x-4 p-4 rounded-5",
                accepted && "bg-surface-primary border-primary",
              )}
            >
              <Checkbox
                id="termsAndCondition"
                checked={accepted}
                onCheckedChange={setAccepted}
              />
              <Label htmlFor="termsAndCondition">
                {t("iAcceptTermsAndWillingToDeleteAccountPerm")}
              </Label>
            </p>

            <div className="pt-12 justify-end flex items-center gap-x-3">
              {cancelButton}
              <Button
                size="2"
                intent="danger"
                disabled={!accepted}
                onClick={() => setStep(2)}
              >
                {t("next")}
              </Button>
            </div>
          </Fragment>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)}>
              <HeadingXl>
                {t(
                  business.isPersonalFinance
                    ? "confirmProfileDeletion"
                    : "confirmAccountDeletion",
                )}
              </HeadingXl>
              <FormField
                name="businessName"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="pt-8 pb-12">
                    <FormLabel>
                      {t("toConfirmTypeBusinessNameFill", {
                        name: business.name,
                      })}
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={
                          business.isPersonalFinance
                            ? "enterYourAccountName"
                            : "enterYourBusinessName"
                        }
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-end gap-x-3">
                {cancelButton}

                <ButtonWithLoader
                  size="2"
                  type="submit"
                  intent="danger"
                  disabled={disableDeleteAccount}
                  disabledAndLoading={
                    deleteBusinessMutation.isSuccess ||
                    deleteBusinessMutation.isPending
                  }
                >
                  {t("deleteAccount")}
                </ButtonWithLoader>
              </div>
            </form>
          </Form>
        )}
      </section>
    </div>
  );
}

ProtectedLayoutWrapper(DeleteBusinessPage);

export default DeleteBusinessPage;

function useLists() {
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  return useMemo(() => {
    return [
      {
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 20 20"
          >
            <path
              fill="currentColor"
              d="M11.25 11.25a2.4 2.4 0 0 1-1.77-.73 2.4 2.4 0 0 1-.73-1.77q0-1.042.73-1.77a2.4 2.4 0 0 1 1.77-.73 2.4 2.4 0 0 1 1.77.73 2.4 2.4 0 0 1 .73 1.77 2.4 2.4 0 0 1-.73 1.77 2.4 2.4 0 0 1-1.77.73m-6.667 2.917q-.515 0-.882-.367a1.2 1.2 0 0 1-.368-.883V4.583q0-.515.368-.882.367-.368.882-.368h13.334q.515 0 .882.368.368.367.368.882v8.334q0 .515-.368.883-.367.366-.882.367zm2.084-1.25h9.166q0-.876.604-1.48a2.01 2.01 0 0 1 1.48-.604V6.667a2.01 2.01 0 0 1-1.48-.604 2.01 2.01 0 0 1-.604-1.48H6.667q0 .876-.604 1.48a2.01 2.01 0 0 1-1.48.604v4.166q.876 0 1.48.604t.604 1.48m10 3.75H2.083q-.515 0-.882-.368a1.2 1.2 0 0 1-.368-.882V5.833h1.25v9.584h14.584z"
            ></path>
          </svg>
        ),
        title: "youWillLooseAllYourRecordedTransactions",
      },

      {
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="none"
            viewBox="0 0 20 20"
          >
            <path
              fill="currentColor"
              d="M.833 14.333q0-.708.365-1.302a2.43 2.43 0 0 1 .969-.906 12.4 12.4 0 0 1 2.625-.969 11.5 11.5 0 0 1 2.708-.323q1.376 0 2.708.323a12.4 12.4 0 0 1 2.625.969q.604.312.97.906.364.594.364 1.302V15q0 .687-.49 1.177t-1.177.49h-10q-.687 0-1.177-.49A1.6 1.6 0 0 1 .833 15zM17.5 16.667h-2.125q.229-.376.344-.802t.114-.865v-.833q0-.917-.51-1.76-.51-.844-1.448-1.449 1.062.126 2 .427.937.303 1.75.74.75.417 1.146.927t.396 1.115V15q0 .687-.49 1.177t-1.177.49M7.5 10a3.2 3.2 0 0 1-2.354-.98 3.2 3.2 0 0 1-.98-2.353q0-1.375.98-2.355A3.2 3.2 0 0 1 7.5 3.333a3.2 3.2 0 0 1 2.354.98 3.2 3.2 0 0 1 .98 2.354 3.2 3.2 0 0 1-.98 2.354A3.2 3.2 0 0 1 7.5 10m8.333-3.333a3.2 3.2 0 0 1-.979 2.354A3.2 3.2 0 0 1 12.5 10a4 4 0 0 1-.583-.052 5 5 0 0 1-.584-.115q.562-.666.865-1.479a4.8 4.8 0 0 0 .302-1.687q0-.875-.302-1.688a5 5 0 0 0-.865-1.479q.293-.105.584-.135a6 6 0 0 1 .583-.032 3.2 3.2 0 0 1 2.354.98 3.2 3.2 0 0 1 .98 2.354M2.5 15h10v-.667a.81.81 0 0 0-.417-.708 11 11 0 0 0-2.27-.844 9.7 9.7 0 0 0-4.625 0q-1.146.282-2.271.844a.81.81 0 0 0-.417.708zm5-6.667q.687 0 1.177-.49.49-.489.49-1.176 0-.688-.49-1.177A1.6 1.6 0 0 0 7.5 5q-.687 0-1.177.49-.49.489-.49 1.177 0 .687.49 1.177t1.177.49"
            ></path>
          </svg>
        ),
        title: "yourPartyDetailsWillBeDeleted",
      },

      isPersonalFinance
        ? null
        : {
            icon: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  fill="currentColor"
                  d="M3.75 18.333q-.5 0-.875-.406t-.375-.885V6.792q-.291-.042-.563-.417a1.36 1.36 0 0 1-.27-.812V2.917q0-.48.375-.865.374-.385.875-.385h14.166q.48 0 .865.385t.385.865v2.646q0 .437-.27.812-.272.375-.563.417v10.25q0 .48-.385.885-.386.405-.865.406zm0-11.52v10.27h12.5V6.813zm13.333-1.25V2.917H2.917v2.646zm-8.958 5.625h3.75q.265 0 .445-.181a.6.6 0 0 0 .18-.448.61.61 0 0 0-.625-.621h-3.75a.6.6 0 0 0-.445.18.6.6 0 0 0-.18.448q0 .267.18.444a.6.6 0 0 0 .445.178"
                ></path>
              </svg>
            ),
            title: "yourInventoryDetailsWillBeDeleted",
          },
    ]
      .filter(Boolean)
      .map((list) => ({ ...list, title: t(list.title) }));
  }, [isPersonalFinance, t]);
}

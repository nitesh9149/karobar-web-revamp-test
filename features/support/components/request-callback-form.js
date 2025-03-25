import { Fragment } from "react";
import Image from "next/image";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { PhoneNumberInput } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useRequestCallback } from "@/features/support/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useTranslation } from "next-i18next";

export const RequestCallbackForm = () => {
  const { t } = useTranslation();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        phoneNumber: z.coerce.string().min(1, {
          message: t("pleaseEnterPhoneNumber"),
        }),
      }),
    ),

    defaultValues: {
      phoneNumber: "",
    },
  });

  const { toast } = useToast();

  const requestCallbackMutation = useRequestCallback({
    onError: (error) => {
      if (error?.response?.data?.detail?.phone_number) {
        form.setError("phoneNumber", {
          message: error?.response?.data?.detail?.phone_number?.[0],
          type: "custom",
        });
      } else {
        toast({
          intent: "destructiveOutline",
          title: error?.response?.data?.detail || t("somethingWentWrong"),
        });
      }
    },
  });

  const user = useUserStore((state) => state.user);

  function onSubmit(data) {
    requestCallbackMutation.mutate({
      phone_number: user?.country.phoneNumberCode + data.phoneNumber,
    });
  }
  return (
    <Fragment>
      <div className="flex flex-col justify-center items-center text-center pb-4">
        <Image
          width={226}
          height={226}
          src="/img/callback.png"
          alt="Request a Callback"
        />
        <HeadingLg className="pb-1.5">
          {t(
            requestCallbackMutation.isSuccess
              ? "thankUForYourInterest"
              : "needToTalkInCall",
          )}
        </HeadingLg>
        <BodyMd className="text-default-secondary">
          {t(
            requestCallbackMutation.isSuccess
              ? "ourTeamWillReactOutSoon"
              : "youCanRequestACallback",
          )}
        </BodyMd>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {!requestCallbackMutation.isSuccess && (
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("phoneNumber")}</FormLabel>
                  <FormControl>
                    <PhoneNumberInput
                      startIcon={user?.country.phoneNumberCode}
                      className="pl-[57px]"
                      startIconClassName="text-default"
                      intent="transparent"
                      placeholder={t("enterYourPhoneNumber")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          <DialogFooter className="justify-center sm:justify-center md:justify-center">
            {requestCallbackMutation.isSuccess ? (
              <DialogClose asChild>
                <Button className="w-full" intent="outline">
                  <span>{t("close")}</span>
                </Button>
              </DialogClose>
            ) : (
              <ButtonWithLoader
                disabledAndLoading={requestCallbackMutation.isPending}
                type="submit"
                intent="primary"
                className="w-full"
              >
                <span>{t("requestACallback")}</span>
              </ButtonWithLoader>
            )}
          </DialogFooter>
        </form>
      </Form>
    </Fragment>
  );
};

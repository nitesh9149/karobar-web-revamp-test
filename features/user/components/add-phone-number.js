import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { UnfoldIcon } from "@/components/icons";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { region } from "@/config/region";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { capitalize } from "@/utils";
import { useUserCountry } from "@/hooks/use-user-country";
import { PhoneNumberWithDialCode } from "@/components/phone-number-with-dial-code";
import { updateUserInfo } from "../services";
import { useTranslation } from "next-i18next";

export const AddPhoneNumberForm = ({
  updatePhoneNumber,
  openOtpDialog,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const country = useUserCountry();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        phoneNumber: z.string().regex(country.phoneNumberValidationRegex, {
          message: t("pleaseEnterValidPhone"),
        }),
      }),
    ),
    defaultValues: {
      dialCode: country.phoneNumberCode,
      phoneNumber: "",
    },
  });

  async function onSubmit(values) {
    try {
      const { data } = await updateUserInfo({
        phone_number: values.phoneNumber,
        country: country.code,
      });
      openOtpDialog();
      updatePhoneNumber(values.phoneNumber);
      toast({ title: data?.detail || t("otpSentSuccessfully") });
    } catch (error) {
      toast({
        intent: "destructiveOutline",
        title:
          capitalize(error?.response?.data?.detail?.phone_number?.[0]) ??
          t("somethingWentWrong"),
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <div className="pt-6">
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("addPhoneNumber")}</FormLabel>
                <FormControl>
                  <PhoneNumberWithDialCode
                    intent="transparent"
                    placeholder="enterYourPhoneNumber"
                    maxLength={country.phoneNumberLength}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            type="submit"
            disabledAndLoading={form.formState.isSubmitting}
          >
            {t("verifyNumber")}
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
};

const PhoneNumberComboBox = ({ value: currentCode, onChange }) => {
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  return (
    <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <Button
            intent="outline"
            role="combobox"
            iconEnd={UnfoldIcon}
            className="w-[150px] justify-between font-normal h-11 py-0"
          >
            {region.countries.find(
              ({ phoneNumberCode }) => phoneNumberCode === currentCode,
            )?.phoneNumberCode ?? "Select Country Code"}
          </Button>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[310px] p-0">
        <Command>
          <CommandInput placeholder="Search country name" autoComplete="off" />
          <CommandEmpty>Country not found.</CommandEmpty>
          <CommandList>
            {region.countries.map(({ name, phoneNumberCode, flag }) => (
              <CommandItem
                key={phoneNumberCode}
                value={phoneNumberCode}
                onSelect={() => {
                  onChange(phoneNumberCode);
                  setPopoverOpen(false);
                }}
              >
                <CommandItemIndicator
                  isSelected={currentCode === phoneNumberCode}
                />
                <figure className="relative size-4 overflow-hidden mr-2">
                  <Image src={flag} alt={`${name} Flag`} fill />
                </figure>
                {`${name} (${phoneNumberCode})`}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

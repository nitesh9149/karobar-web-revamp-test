import React, { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { ButtonWithLoader } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { region } from "@/config/region";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PhoneNumberInput } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import Image from "next/image";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";
import { sendOtpRequest } from "../services";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

function LoginByPhoneNumberForm({ afterSubmit, country, setCountry }) {
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        phoneNumber: z.string().regex(country.phoneNumberValidationRegex, {
          message: t("pleaseEnterValidPhone"),
        }),
      }),
    ),

    defaultValues: {
      phoneNumber: "",
    },
  });

  async function onSubmit(values) {
    const { phoneNumber } = values;
    mixpanel.trackLogin("phone");

    try {
      const data = await sendOtpRequest({
        phone_number: phoneNumber,
        country: country.code,
      });
      afterSubmit(phoneNumber);
      toast({
        title: data?.detail,
      });
    } catch (error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data.detail || t("somethingWentWrong"),
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="phoneNumber"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("phoneNumber")}</FormLabel>
              <FormControl>
                <PhoneNumberInput
                  autoComplete="off"
                  className="pl-[87px]"
                  maxLength={country.phoneNumberLength}
                  startIcon={
                    <CountryDialCodeCombobox
                      country={country}
                      setCountry={setCountry}
                    />
                  }
                  startIconClassName={
                    region.countries.length > 1 && "pointer-events-auto"
                  }
                  placeholder={country.phoneNumberHintText}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <ButtonWithLoader
          type="submit"
          className="mt-5 w-full"
          disabledAndLoading={form.formState.isSubmitting}
        >
          {t("continue")}
        </ButtonWithLoader>
      </form>
    </Form>
  );
}

function CountryDialCodeCombobox({ country, setCountry }) {
  const { t } = useTranslation();
  const [countryPopoverOpen, setCountryPopoverOpen] = useState(false);

  return (
    <Popover
      open={countryPopoverOpen}
      onOpenChange={(open) => {
        // Only show popover for more than one countries
        if (region.countries.length > 1) {
          setCountryPopoverOpen(open);
        }
      }}
    >
      <PopoverTrigger className="flex items-center gap-x-2 text-default text-16 font-normal">
        <figure className="relative w-4 h-3 flex items-center">
          <Image
            fill
            className="object-contain"
            alt={`${country.name} Flag`}
            src={country.flag}
          />
        </figure>
        <span>{country.phoneNumberCode}</span>
      </PopoverTrigger>

      <PopoverContent
        sideOffset={20}
        alignOffset={-20}
        align="start"
        className="w-[310px] border border-border p-0"
      >
        <Command>
          <CommandInput align="end" placeholder="searchCountry" />
          <CommandEmpty>{t("countryNotFound")}.</CommandEmpty>
          <CommandList>
            {region.countries.map((c) => {
              return (
                <CommandItem
                  key={c.name}
                  className="flex items-center gap-x-3"
                  value={c}
                  onSelect={() => {
                    setCountry(c);
                    setCountryPopoverOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={c.name === country.name} />
                  <figure className="relative w-4 h-3 flex items-center">
                    <Image
                      fill
                      className="object-contain"
                      alt={`${c.name} Flag`}
                      src={c.flag}
                    />
                  </figure>
                  <span>{c.name}</span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { LoginByPhoneNumberForm };

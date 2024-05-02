import React from "react";
import { BodyLg, HeadingXl } from "../ui/typography";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Button, ButtonWithLoader } from "../ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { BusinessCategorySelect } from "./business-category-select";
import { businessTypes } from "@/data/business";
import { RedirectLoader } from "../redirect-loader";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/router";
import { CountrySelect } from "./country-select";
import { profileTypes } from "../profile-type-radio-group";
import { useMutation } from "@tanstack/react-query";
import { createBusiness } from "@/services/business";
import { ArrowLeftIcon } from "../icons";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { REGION } from "@/config/region";

function AccountSetup({ profileType, stepBack }) {
  let accountSetupSchema;

  if (profileType === profileTypes[0].type) {
    accountSetupSchema = z.object({
      name: z.string().min(1, "Please enter name"),
      businessName: z.string().min(1, "Please enter business name"),
      businessCategory: z.string().min(1, "Please choose business category"),
      country: z.string().min(1, "Please choose country"),
    });
  } else if (profileType === profileTypes[1].type) {
    accountSetupSchema = z.object({
      name: z.string().min(1, "Please enter name"),
      country: z.string().min(1, "Please choose country"),
    });
  }

  const router = useRouter();
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();

  const {
    mutate: accountSetupFn,
    isSuccess,
    isPending,
  } = useMutation({
    mutationFn: createBusiness,
  });

  const form = useForm({
    resolver: zodResolver(accountSetupSchema),
    defaultValues: {
      name: user?.name || "",
      businessName: "",
      businessCategory: "",
      country: "",
    },
  });

  async function onSubmit(values) {
    const { name, businessName, businessCategory, country } = values;
    let payload;

    if (profileType === profileTypes[0].type) {
      payload = {
        name: businessName,
        category: businessCategory,
        profile_type: profileTypes[0].type,
        business_type: businessTypes[0].value,
        country,
        meta: {
          user_full_name: name,
        },
      };
    } else if (profileType === profileTypes[1].type) {
      payload = {
        country,
        name,
        profile_type: profileTypes[1].type,
        meta: {
          user_full_name: name,
        },
      };
    }

    accountSetupFn(payload, {
      onSuccess(data) {
        const businesses = [
          ...user.businesses,
          { role: "admin", business: data, permissions: [] },
        ];
        setUserInfo({
          ...user,
          fullName: name,
          businesses,
        });
        Cookies.set(BUSINESS_IDX, businesses[0].business.idx);
        router.push("/");
      },
      onError(error) {
        console.log({ error });
        toast({
          intent: "destructiveOutline",
          title:
            error?.response?.data?.name?.[0] ??
            error.message ??
            "Something went wrong",
        });
      },
    });
  }

  return (
    <>
      {isSuccess && <RedirectLoader>Setting up your Account...</RedirectLoader>}
      <div className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5  max-w-[550px] w-full">
        <div className="mb-16">
          <LightAndClassicModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src={REGION.logo.dark}
            />
          </LightAndClassicModeImage>
          <DarkModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src={REGION.logo.light}
            />
          </DarkModeImage>
        </div>

        <div>
          <HeadingXl>Create an Account</HeadingXl>
          <BodyLg as="p" className="font-normal text-default-secondary">
            Let’s create your account to get started.
          </BodyLg>

          <Form {...form}>
            <form className="mt-8" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <FormField
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <Input placeholder="eg. Ram Karki" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {profileType === profileTypes[0].type && (
                  <FormField
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="eg. Hamro Pasal" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {profileType === profileTypes[0].type && (
                  <FormField
                    name="businessCategory"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>Business Category</FormLabel>
                          <BusinessCategorySelect {...field} />
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                )}

                <FormField
                  name="country"
                  render={({ field }) => {
                    return (
                      <FormItem>
                        <FormLabel>Select Country</FormLabel>
                        <CountrySelect {...field} />
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
              <div className="flex items-center justify-between mt-16">
                <Button
                  size="2"
                  onClick={stepBack}
                  intent="neutralAccent"
                  iconStart={ArrowLeftIcon}
                >
                  Back
                </Button>
                <ButtonWithLoader
                  size="2"
                  type="submit"
                  disabledAndLoading={isPending}
                >
                  Create an Account
                </ButtonWithLoader>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}

export { AccountSetup };

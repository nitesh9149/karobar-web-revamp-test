import React, { useState } from "react";
import { BodyLg, HeadingXl } from "@/components/ui/typography";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { businessTypes } from "@/data/business";
import { useAuth } from "@/context/auth";
import { authAxios } from "@/lib/axios";
import { RedirectLoader } from "@/components/redirect-loader";
import { useRouter } from "next/router";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { BusinessCategorySelect } from "@/components/login/business-category-select";
import { ShowFallbackUntilUserStateIsPopulated } from "@/components/fallback-until-user-loads";

export default function AccountSetupPage() {
  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
        <AccountSetup />
      </div>
    </ShowFallbackUntilUserStateIsPopulated>
  );
}

const accountSetupSchema = z.object({
  name: z.string().min(1, "Please enter name"),
  businessName: z.string().min(1, "Please enter business name"),
  businessCategory: z.string().min(1, "Please choose business category"),
});

function AccountSetup() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, setUser } = useAuth();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm({
    resolver: zodResolver(accountSetupSchema),
    defaultValues: {
      name: user.name || "",
      businessName: "",
      businessCategory: "",
    },
  });

  async function onSubmit(values) {
    const { name, businessName, businessCategory } = values;

    try {
      const { data } = await authAxios.post("/business/", {
        name: businessName,
        category: businessCategory,
        business_type: businessTypes[0].value,
        meta: {
          user_full_name: name,
        },
      });

      setUser({
        ...user,
        name: name,
        businesses: [...user.businesses, data],
      });

      setIsSuccess(true);
      router.push("/");
    } catch (error) {
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title: error.message || "Something went wrong",
      });
    }
  }

  return (
    <>
      {isSuccess && <RedirectLoader />}
      <div className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5  max-w-[550px] w-full">
        <div className="mb-16">
          <LightAndClassicModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src="/img/karobar-dark.png"
            />
          </LightAndClassicModeImage>
          <DarkModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src={"/img/karobar-light.png"}
            />
          </DarkModeImage>
        </div>
        <div>
          <HeadingXl>Get Started in 3 Steps</HeadingXl>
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
              </div>
              <div className="text-right mt-16">
                <ButtonWithLoader
                  size="2"
                  type="submit"
                  disabledAndLoading={form.formState.isSubmitting}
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

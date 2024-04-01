"use client";

import React, { useEffect, useState } from "react";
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
import { Button } from "../ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";
import { authAxios } from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";
import { BusinessCategorySelect } from "./business-category-select";
import { useSession } from "next-auth/react";
import { useRouter } from "next-nprogress-bar";
import { businessTypes } from "@/data/business";

const accountSetupSchema = z.object({
  name: z.string().min(1, "Please enter name"),
  businessName: z.string().min(1, "Please enter business name"),
  businessCategory: z.string().min(1, "Please choose business category"),
});

function AccountSetup() {
  const router = useRouter();
  const { toast } = useToast();
  const { data: session, update } = useSession();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm({
    resolver: zodResolver(accountSetupSchema),
    defaultValues: {
      name: session?.user?.name || "",
      businessName: "",
      businessCategory: "",
    },
  });

  async function onSubmit(values) {
    const { name, businessName, businessCategory } = values;
    try {
      const response = await authAxios.post("/business/", {
        name: businessName,
        category: businessCategory,
        business_type: businessTypes[0].value,
        meta: {
          full_name: name,
        },
      });

      await update({
        ...session,
        user: {
          ...session.user,
          name: name,
          businesses: [...session?.user?.businesses, response.data],
        },
      });

      toast({
        title: "Account Setup Successfully",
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

  // The form object may change on every render, so we are getting the setValue
  const { setValue } = form;

  // initially session is undefined, so after getting the username from the session, we are populating it in our form
  // TODO: Search for better alternative's
  useEffect(() => {
    if (session?.user?.name) {
      setValue("name", session.user.name);
    }
  }, [session?.user?.name, setValue]);

  if (isSuccess) {
    return <p>Redirecting...</p>;
  }

  return (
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
              <Button
                size="2"
                type="submit"
                loading={form.formState.isSubmitting}
                disabled={form.formState.isSubmitting}
              >
                Create an Account
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

export { AccountSetup };

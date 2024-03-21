"use client";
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
import { Button } from "../ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";
import { Select, SelectTrigger } from "../ui/select";
import { SelectValue } from "@radix-ui/react-select";
import { useRouter } from "next/navigation";
import { AUTH_STATUS, useAuth } from "@/context/auth";
import { authAxios } from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";

const accountSetupSchema = z.object({
  name: z.string().min(1, "Please enter name"),
  businessName: z.string().min(1, "Please enter business name"),
});

function AccountSetup() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, setAuth } = useAuth();
  const { userInfo } = auth;

  const form = useForm({
    resolver: zodResolver(accountSetupSchema),
    defaultValues: { name: userInfo?.name || "", businessName: "" },
  });

  async function onSubmit(values) {
    const { name, businessName } = values;
    try {
      const { data } = await authAxios.post("/business/", {
        name: businessName,
        business_type: "retailer",
        category: "7ZN7xpCwEbTqATvW7X5DqS",
        meta: {
          full_name: name,
        },
      });
      setAuth({
        userInfo: { name, businesses: [...userInfo.businesses, data] },
        status: AUTH_STATUS.SUCCESS,
      });

      toast({
        title: "Account Setup Successfull",
      });

      // router.push("/");
    } catch (error) {
      toast({
        title: "Something went wrong",
      });
    }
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
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Category</FormLabel>
                    <Select>
                      <FormControl>
                        <SelectTrigger intent="form" size="2">
                          <SelectValue
                            placeholder="Select Category"
                            {...field}
                          />
                        </SelectTrigger>
                      </FormControl>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            <div className="text-right mt-16">
              <Button
                size="2"
                type="submit"
                loading={form.formState.isLoading}
                disabled={form.formState.isLoading}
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

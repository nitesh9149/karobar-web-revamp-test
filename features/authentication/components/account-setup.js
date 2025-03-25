import React from "react";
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
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { useToast } from "@/hooks/use-toast";
import { businessTypes } from "@/data/business";
import { RedirectLoader } from "@/components/redirect-loader";
import { useRouter } from "next/router";
import { CountrySelect } from "./country-select";
import { ArrowLeftIcon } from "@/components/icons";
import { region } from "@/config/region";
import { BusinessCategoryComboBox } from "@/components/business-category-combobox";
import Cookies from "js-cookie";
import { BUSINESS_IDX, PROFILE_TYPES } from "@/data/constants";
import { useCreateBusiness } from "@/features/business/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import RegionImage from "@/components/region-image";
import { useTranslation } from "next-i18next";

function AccountSetup({ profileType, stepBack }) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const updateBusinessInfo = useBusinessStore(
    (state) => state.updateBusinessInfo,
  );

  const countryCode = region.countries.find(
    (country) => country.code === user.country?.code,
  )?.code;

  const createAccountSetupSchema = useCreateAccountSetupSchema();
  const { mutate: accountSetupFn, isSuccess, isPending } = useCreateBusiness();

  const form = useForm({
    resolver: zodResolver(createAccountSetupSchema),
    defaultValues: {
      profileType,
      name: user?.fullName || "",
      businessName: "",
      businessCategory: "",
      country: "",
    },
  });

  async function onSubmit(values) {
    const { name, businessName, businessCategory, country } = values;

    let payload = {
      // If user already has a country configured
      // then simply use that country.
      // In that case the country coming from the
      // select will always be a falsy value.
      // So we are using countryIdx as a fallback
      // value
      country: country || countryCode,
      profile_type: profileType,
      meta: {
        user_full_name: name,
      },
    };

    if (profileType === PROFILE_TYPES.BUSINESS) {
      payload = {
        ...payload,
        name: businessName,
        category: businessCategory,
        business_type: businessTypes[0].value,
      };
    } else if (profileType === PROFILE_TYPES.PERSONAL) {
      payload = {
        ...payload,
        name,
      };
    }

    accountSetupFn(payload, {
      onSuccess(data) {
        updateUserInfo(data);
        const businesses = data.businesses;
        const business = businesses[0];

        Cookies.set(BUSINESS_IDX, business.business.idx, { expires: 30 });
        updateBusinessInfo(business);
        router.push("/");
        form.reset();
      },

      onError(error) {
        toast({
          intent: "destructiveOutline",
          title:
            error?.response?.data?.name?.[0] ??
            error.message ??
            t("somethingWentWrong"),
        });
      },
    });
  }

  return (
    <>
      {isSuccess && <RedirectLoader />}
      <div className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5 max-w-[550px] w-full">
        <div className="mb-16">
          <LightAndClassicModeImage>
            <RegionImage
              width={132}
              height={24}
              src="logo-light.png"
              alt="Logo for karobar"
            />
          </LightAndClassicModeImage>
          <DarkModeImage>
            <RegionImage
              width={132}
              height={24}
              src="logo-dark.png"
              alt="Logo for karobar"
            />
          </DarkModeImage>
        </div>

        <div>
          <HeadingXl>{t("createAnAccount")}</HeadingXl>
          <BodyLg as="p" className="font-normal text-default-secondary">
            {t("enterFollowingDetailsToGetStarted")}
          </BodyLg>

          <Form {...form}>
            <form className="mt-8" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <FormField
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("yourName")}</FormLabel>
                      <FormControl>
                        <Input
                          maxLength="50"
                          placeholder="eg. Ram Karki"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {profileType === PROFILE_TYPES.BUSINESS && (
                  <FormField
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("yourBusinessName")}</FormLabel>
                        <FormControl>
                          <Input
                            maxLength="100"
                            placeholder="eg. Hamro Pasal"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {profileType === PROFILE_TYPES.BUSINESS && (
                  <FormField
                    name="businessCategory"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>{t("businessCategory")}</FormLabel>
                          <BusinessCategoryComboBox {...field} />
                        </FormItem>
                      );
                    }}
                  />
                )}

                {!user?.country && (
                  <FormField
                    name="country"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>{t("selectCountry")}</FormLabel>
                          <CountrySelect {...field} />
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between mt-16">
                {region.enableMultiBusiness ? (
                  <Button
                    size="2"
                    onClick={stepBack}
                    intent="neutralAccent"
                    iconStart={ArrowLeftIcon}
                  >
                    {t("back")}
                  </Button>
                ) : (
                  // using div make following button stick to the right
                  <div />
                )}

                <ButtonWithLoader
                  size="2"
                  type="submit"
                  disabledAndLoading={isPending}
                >
                  {t("createAnAccount")}
                </ButtonWithLoader>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}

function useCreateAccountSetupSchema() {
  const { t } = useTranslation();
  const country = useUserStore((state) => state.user.country);

  const baseSchema = z.object({
    name: z.string().trim().min(1, t("pleaseEnterYourFullName")),
    country: country
      ? z.literal("")
      : z.string().min(1, t("pleaseChooseCountry")),
  });

  return z.discriminatedUnion("profileType", [
    z.object({
      ...baseSchema.shape,
      profileType: z.literal(PROFILE_TYPES.BUSINESS),
      businessName: z.string().trim().min(1, t("enterBusinessName")),
      businessCategory: z.string().min(1, t("chooseBusinessCategory")),
    }),
    z.object({
      ...baseSchema.shape,
      profileType: z.literal(PROFILE_TYPES.PERSONAL),
    }),
  ]);
}

export { AccountSetup };

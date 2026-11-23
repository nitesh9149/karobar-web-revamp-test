import { Fragment, useState } from "react";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { LoginByPhoneNumberForm } from "@/features/authentication/components/login-by-phone-number";
import { BodyLg, Heading2Xl } from "@/components/ui/typography";
import { cn } from "@/utils";
import { LoginViaQrCode } from "@/features/authentication/components/login-via-qr-code";
import { OtpVerification } from "@/features/authentication/components/otp-verification";
import { LoginSlider } from "./login-slider";
import { region } from "@/config/region";
import { useTranslation } from "next-i18next";
import { LanguageSelect } from "@/components/language-select";
import RegionImage from "@/components/region-image";
import { LoginViaApple, LoginViaGoogle } from "./social-sign-in";
import { SupportAgentIcon } from "@/components/icons";
import { LoginContactSupportDialog } from "./login-contact-support-dialog";
import { useRouter } from "next/router";
import { LOGIN_METHOD_QUERY_PARAM, PHONE_LOGIN_METHOD } from "@/data/constants";

function OnboardingFlow() {
  const { t } = useTranslation();
  const router = useRouter();
  const showPhoneLogin =
    region.hasPhoneLogin ||
    router.query[LOGIN_METHOD_QUERY_PARAM] === PHONE_LOGIN_METHOD;
  const [step, setStep] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState(region.defaultCountry);

  return step === 0 ? (
    <div className="w-full max-w-7xl mx-auto">
      <section
        className={cn(
          "bg-background md:shadow-3 md:p-3 md:rounded-5 grid md:grid-cols-[0.8fr_1fr] gap-3",
        )}
      >
        <div className="md:px-[44px] md:py-[38px] flex justify-center">
          <div className="max-w-[472px] w-full">
            <div className="mb-[72px] md:mb-[100px]">
              <div className="flex items-center justify-between">
                <div className="flex">
                  <LightAndClassicModeImage>
                    <RegionImage
                      width={132}
                      height={24}
                      src="logo-light.png"
                      alt={`Logo for ${region.appName}`}
                    />
                  </LightAndClassicModeImage>
                  <DarkModeImage>
                    <RegionImage
                      width={132}
                      height={24}
                      src="logo-dark.png"
                      alt={`Logo for ${region.appName}`}
                    />
                  </DarkModeImage>
                </div>
                <LanguageSelect />
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <Heading2Xl>{t("letsGetStarted")}</Heading2Xl>
                <BodyLg className="text-default-secondary font-normal" as="p">
                  {t("pleaseLoginToContinue")}
                </BodyLg>
              </div>
              <div className="space-y-8">
                {showPhoneLogin && (
                  <Fragment>
                    <LoginByPhoneNumberForm
                      country={country}
                      setCountry={setCountry}
                      afterSubmit={(phoneNumber) => {
                        setStep(1);
                        setPhoneNumber(phoneNumber);
                      }}
                    />
                    <div className="after:top-1/2 after:-translate-y-1/2 text-center relative after:contents-[''] after:absolute after:inset-x-0 after:border after:border-soft ">
                      <span className="px-2 bg-background font-medium text-16 text-default  relative z-10">
                        {t("or")}
                      </span>
                    </div>
                  </Fragment>
                )}

                <ul className="[&>li>button]:w-full space-y-4">
                  {region.hasSocialLogin && (
                    <>
                      <li>
                        <LoginViaGoogle />
                      </li>
                      <li>
                        <LoginViaApple />
                      </li>
                    </>
                  )}
                  <li>
                    <LoginViaQrCode />
                  </li>
                </ul>

                {region.showLoginContactSupport && (
                  <div className="flex items-center justify-center gap-2 text-16 text-default-secondary">
                    <SupportAgentIcon className="shrink-0" />
                    <span>
                      {t("havingTroubleLoggingIn")}{" "}
                      <LoginContactSupportDialog>
                        <button
                          type="button"
                          className="font-semibold text-default hover:underline"
                        >
                          {t("contactSupport")}
                        </button>
                      </LoginContactSupportDialog>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="md:block hidden bg-tertiary rounded-5 p-12">
          <LoginSlider country={country} />
        </div>
      </section>
    </div>
  ) : step === 1 ? (
    <OtpVerification
      country={country}
      phoneNumber={phoneNumber}
      stepBack={() => setStep(0)}
    />
  ) : null;
}

export { OnboardingFlow };

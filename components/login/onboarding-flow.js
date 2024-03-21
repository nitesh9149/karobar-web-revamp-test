"use client";
import { useEffect, useState } from "react";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { LoginByPhoneNumberForm } from "@/components/login/login-by-phone-number";
import { BodyLg, Heading2xl } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  LoginViaApple,
  LoginViaFacebook,
  LoginViaGoogle,
} from "@/components/login/social-sign-in";
import { LoginViaQrCode } from "@/components/login/login-via-qr-code";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { OtpVerification } from "@/components/login/otp-verification";
import { AccountSetup } from "@/components/login/account-setup";
import { useAuth } from "@/context/auth";

function OnboardingFlow() {
  const [step, setStep] = useState(0);
  const { isSemiAuthenticated } = useAuth();
  const semiAuthenticated = isSemiAuthenticated();
  const [phoneNumber, setPhoneNumber] = useState("");

  function stepBackToFirstStep() {
    setStep(0);
  }

  useEffect(() => {
    if (semiAuthenticated) {
      setStep(2);
    }
  }, [semiAuthenticated]);

  return (
    <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
      {step === 0 ? (
        <div className="w-full max-w-7xl mx-auto">
          <section
            className={cn(
              "bg-background md:shadow-3 md:p-3 md:rounded-5 grid md:grid-cols-[0.8fr_1fr] gap-3"
            )}
          >
            <div className="md:px-[44px] md:py-[38px] flex justify-center">
              <div className="max-w-[472px] w-full">
                <div className="mb-[72px] md:mb-[100px]">
                  <div className="flex items-center justify-between">
                    <div className="flex">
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
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <Heading2xl>Let’s Get Started</Heading2xl>
                    <BodyLg
                      className="text-default-secondary font-normal"
                      as="p"
                    >
                      Please Login in to Continue
                    </BodyLg>
                  </div>
                  <div className="space-y-8">
                    <LoginByPhoneNumberForm
                      afterSubmit={(phoneNumber) => {
                        setStep(1);
                        setPhoneNumber(phoneNumber);
                      }}
                    />
                    <div className="after:top-1/2 after:-translate-y-1/2 text-center relative after:contents-[''] after:absolute after:inset-x-0 after:border after:border-soft ">
                      <span className="px-2 bg-background font-medium text-16 text-default  relative z-10">
                        or
                      </span>
                    </div>
                    <ul className="[&>li>button]:w-full  space-y-4">
                      <li>
                        <GoogleOAuthProvider
                          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
                        >
                          <LoginViaGoogle />
                        </GoogleOAuthProvider>
                      </li>
                      <li>
                        <LoginViaFacebook />
                      </li>
                      <li>
                        <LoginViaApple />
                      </li>
                      <li>
                        <LoginViaQrCode />
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div className="md:flex items-center justify-center  hidden bg-tertiary rounded-5 p-12">
              <h1>Mock Up with Slider</h1>
            </div>
          </section>
        </div>
      ) : step === 1 ? (
        <OtpVerification
          phoneNumber={phoneNumber}
          stepBack={stepBackToFirstStep}
          afterSubmit={() => setStep(2)}
        />
      ) : step === 2 ? (
        <AccountSetup />
      ) : null}
    </div>
  );
}

export { OnboardingFlow };

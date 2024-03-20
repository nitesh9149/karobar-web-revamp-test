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

export const metadata = {
  title: "Login",
};

export default function AuthIndexPage() {
  return (
    <div
      className={cn(
        "h-full overflow-y-auto scrollbar-thin bg-secondary"
        // !showLoginForm && "flex items-center justify-center p-3"
      )}
    >
      <div className="w-full max-w-7xl mx-auto lg:p-10">
        <section
          className={cn(
            "bg-background shadow-2 lg:rounded-5 grid lg:grid-cols-[0.8fr_1fr] gap-3  p-3"
            // !showLoginForm && "rounded-5"
          )}
        >
          <div className="flex justify-center px-6 lg:px-[44px] py-[38px]">
            <div className="max-w-[472px] w-full">
              <div className="mb-[72px] lg:mb-[100px]">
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
                  <BodyLg className="text-default-secondary font-normal" as="p">
                    {/* {showLoginForm
                      ? "Please enter phone number to continue"
                      : "Please Login in to Continue"} */}
                    Please Login in to Continue
                  </BodyLg>
                </div>
                <div className="space-y-8">
                  <LoginByPhoneNumberForm />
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
          <div className="lg:flex items-center justify-center  hidden bg-tertiary rounded-5 p-12">
            <h1>Mock Up with Slider</h1>
          </div>
        </section>
      </div>
    </div>
  );
}

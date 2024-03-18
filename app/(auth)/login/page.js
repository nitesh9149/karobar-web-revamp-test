import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { LanguageSelect } from "@/components/login/language-select";
import { LoginForm } from "@/components/login/login-form";
import { ScanQrCodeDialog } from "@/components/login/scan-qr-code-dialog";
import { Button } from "@/components/ui/button";
import { BodyLg, Heading2xl } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import Image from "next/image";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Login",
};

export default function AuthIndexPage() {
  const showLoginForm = Math.random() > 0.5;
  return (
    <div
      className={cn(
        "h-full overflow-y-auto scrollbar-thin bg-secondary",
        !showLoginForm && "flex items-center justify-center p-3"
      )}
    >
      <div className="w-full max-w-7xl mx-auto lg:p-10">
        <section
          className={cn(
            "bg-background shadow-2 lg:rounded-5 grid lg:grid-cols-[0.8fr_1fr] gap-3  p-3",
            !showLoginForm && "rounded-5"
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
                  <LanguageSelect />
                </div>
              </div>
              <div className="space-y-8">
                <div className="space-y-3">
                  <Heading2xl>Let’s Get Started</Heading2xl>
                  <BodyLg className="text-default-secondary font-normal" as="p">
                    {showLoginForm
                      ? "Please enter phone number to continue"
                      : "Please Login in to Continue"}
                  </BodyLg>
                </div>
                <div className="space-y-8">
                  {showLoginForm && (
                    <>
                      <LoginForm />
                      <div className="after:top-1/2 after:-translate-y-1/2 text-center relative after:contents-[''] after:absolute after:inset-x-0 after:border after:border-soft ">
                        <span className="px-2 bg-background font-medium text-16 text-default  relative z-10">
                          or
                        </span>
                      </div>
                    </>
                  )}
                  <ul className="[&>li>button]:w-full  space-y-4">
                    <li>
                      <Button iconStart={GoogleIcon} intent="neutralAccent">
                        Continue with Google
                      </Button>
                    </li>
                    <li>
                      <Button iconStart={FacebookIcon} intent="neutralAccent">
                        Continue with Facebook
                      </Button>
                    </li>
                    <li>
                      <Button iconStart={AppleIcon} intent="neutralAccent">
                        Continue with Apple
                      </Button>
                    </li>
                    <li>
                      <ScanQrCodeDialog>
                        <Button
                          style={{
                            backgroundColor: "var(--neutral-12)",
                          }}
                          iconStart={ScanQrCodeIcon}
                          className="text-inverse hover:opacity-95 active:opacity-100"
                        >
                          Login by Scanning QR Code
                        </Button>
                      </ScanQrCodeDialog>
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

function FacebookIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="25"
      height="24"
      viewBox="0 0 25 24"
      fill="none"
    >
      <path
        d="M24 12.0699C24 5.7186 18.8513 0.56988 12.5 0.56988C6.14872 0.56988 1 5.7186 1 12.0699C1 17.8099 5.20538 22.5674 10.7031 23.4302V15.3941H7.7832V12.0699H10.7031V9.53629C10.7031 6.6541 12.42 5.06207 15.0468 5.06207C16.305 5.06207 17.6211 5.28668 17.6211 5.28668V8.11675H16.171C14.7424 8.11675 14.2969 9.00322 14.2969 9.91266V12.0699H17.4863L16.9765 15.3941H14.2969V23.4302C19.7946 22.5674 24 17.8099 24 12.0699Z"
        fill="#0091FF"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        fill="#4285F4"
        fillRule="evenodd"
        d="M23.04 12.261c0-.815-.073-1.6-.21-2.352H12v4.449h6.19a5.29 5.29 0 01-2.296 3.47v2.886h3.717c2.174-2.002 3.429-4.95 3.429-8.452z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#34A853"
        fillRule="evenodd"
        d="M12 23.5c3.105 0 5.708-1.03 7.61-2.786l-3.716-2.886c-1.03.69-2.347 1.098-3.894 1.098-2.995 0-5.53-2.023-6.435-4.74H1.723v2.979A11.496 11.496 0 0012 23.5z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#FBBC05"
        fillRule="evenodd"
        d="M5.565 14.185A6.913 6.913 0 015.205 12c0-.758.13-1.495.36-2.185v-2.98H1.723A11.495 11.495 0 00.5 12c0 1.856.444 3.612 1.223 5.165l3.842-2.98z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#EA4335"
        fillRule="evenodd"
        d="M12 5.074c1.688 0 3.204.58 4.396 1.72l3.298-3.299C17.703 1.64 15.1.5 12 .5A11.496 11.496 0 001.723 6.835l3.842 2.98C6.47 7.097 9.005 5.074 12 5.074z"
        clipRule="evenodd"
      ></path>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      className="text-icon-active"
    >
      <path
        fill="currentColor"
        d="M21.28 18.424c-.347.803-.759 1.543-1.236 2.223-.65.927-1.183 1.569-1.593 1.925-.636.585-1.317.885-2.047.902-.524 0-1.156-.15-1.891-.452-.738-.3-1.416-.45-2.036-.45-.65 0-1.348.15-2.094.45-.747.303-1.348.46-1.808.476-.7.03-1.398-.278-2.094-.926-.444-.387-1-1.052-1.666-1.993-.714-1.005-1.302-2.17-1.762-3.5-.493-1.435-.74-2.825-.74-4.17 0-1.542.333-2.871 1-3.985a5.867 5.867 0 012.095-2.12 5.635 5.635 0 012.832-.798c.556 0 1.285.172 2.19.51.904.339 1.484.51 1.738.51.19 0 .835-.2 1.927-.601 1.033-.372 1.904-.526 2.618-.465 1.935.156 3.39.919 4.356 2.293-1.73 1.049-2.587 2.517-2.57 4.401.016 1.468.548 2.69 1.595 3.659.474.45 1.003.798 1.593 1.045-.128.37-.263.725-.406 1.066zM16.844.96c0 1.15-.42 2.224-1.258 3.218-1.011 1.182-2.234 1.865-3.56 1.757A3.58 3.58 0 0112 5.5c0-1.105.48-2.287 1.334-3.253.426-.489.968-.896 1.626-1.22.656-.32 1.276-.497 1.86-.527.017.154.024.308.024.46z"
      ></path>
    </svg>
  );
}

function ScanQrCodeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="none"
      viewBox="0 0 20 20"
      className="text-icon-inverse-secondary"
    >
      <g>
        <g fill="currentColor">
          <path d="M11.429 17.143h2.857V20h-2.857v-2.857z"></path>
          <path d="M17.143 17.143H20V20h-2.857v-2.857z"></path>
          <path d="M11.429 11.429h2.857v2.857h-2.857v-2.857z"></path>
          <path d="M14.286 14.286h2.857v2.857h-2.857v-2.857z"></path>
          <path d="M17.143 11.429H20v2.857h-2.857v-2.857z"></path>
          <path d="M0 2.857A2.857 2.857 0 012.857 0h2.857a2.857 2.857 0 012.857 2.857v2.857a2.857 2.857 0 01-2.857 2.857H2.857A2.857 2.857 0 010 5.714V2.857zM2.857 1.43c-.789 0-1.428.64-1.428 1.428v2.857c0 .79.64 1.429 1.428 1.429h2.857c.79 0 1.429-.64 1.429-1.429V2.857c0-.789-.64-1.428-1.429-1.428H2.857z"></path>
          <path d="M2.857 2.857h2.857v2.857H2.857V2.857z"></path>
          <path d="M0 14.286a2.857 2.857 0 012.857-2.857h2.857a2.857 2.857 0 012.857 2.857v2.857A2.857 2.857 0 015.714 20H2.857A2.857 2.857 0 010 17.143v-2.857zm2.857-1.429c-.789 0-1.428.64-1.428 1.429v2.857c0 .789.64 1.429 1.428 1.429h2.857c.79 0 1.429-.64 1.429-1.429v-2.857c0-.79-.64-1.429-1.429-1.429H2.857z"></path>
          <path d="M2.857 14.286h2.857v2.857H2.857v-2.857z"></path>
          <path d="M11.429 2.857A2.857 2.857 0 0114.286 0h2.857A2.857 2.857 0 0120 2.857v2.857a2.857 2.857 0 01-2.857 2.857h-2.857a2.857 2.857 0 01-2.857-2.857V2.857zm2.857-1.428c-.79 0-1.429.64-1.429 1.428v2.857c0 .79.64 1.429 1.429 1.429h2.857c.789 0 1.428-.64 1.428-1.429V2.857c0-.789-.64-1.428-1.428-1.428h-2.857z"></path>
          <path d="M14.286 2.857h2.857v2.857h-2.857V2.857z"></path>
        </g>
      </g>
    </svg>
  );
}

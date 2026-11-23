import { ReactNode, useEffect, useState } from "react";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ButtonLink } from "@/components/ui/button";
import { BodyMd } from "@/components/ui/typography";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getSocialProfileUrl,
  socialIcons,
} from "@/components/follow-us-section";
import { useContactInfo } from "@/features/support/queries-mutations";
import { region } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";

type ContactInfoItem = { type: string; value: string };

function LoginContactSupportDialog({ children }: { children: ReactNode }) {
  // Fetch on page load so the dialog opens with data ready.
  // Wait until mounted: the login page clears the query cache on mount,
  // which would cancel an earlier request and leave it stuck loading.
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const contactInfoQuery = useContactInfo(
    { country: region.defaultCountry.code },
    { throwOnError: false, enabled: isMounted },
  );

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="contactSupport" className="max-w-[512px]">
        <div>
          <LoginContactSupportContent query={contactInfoQuery} />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

function LoginContactSupportContent({
  query,
}: {
  query: ReturnType<typeof useContactInfo>;
}) {
  const { t } = useTranslation();
  const { data, isPending, isError } = query;

  const contacts: ContactInfoItem[] = data?.contacts ?? [];
  const socials: ContactInfoItem[] = (data?.about ?? []).filter(
    ({ value }: ContactInfoItem) => Boolean(value),
  );

  if (isPending) {
    return (
      <div className="space-y-4 pb-2">
        <Skeleton className="h-5 w-40 rounded-2" />
        <Skeleton className="h-6 w-64 rounded-2" />
        <Skeleton className="h-6 w-52 rounded-2" />
        <Skeleton className="h-6 w-52 rounded-2" />
      </div>
    );
  }

  if (isError || (contacts.length === 0 && socials.length === 0)) {
    return (
      <p className="text-16 text-default-secondary pb-2">
        {t(isError ? "somethingWentWrong" : "noResultsFound")}
      </p>
    );
  }

  return (
    <div className="space-y-6 pb-2">
      {contacts.length > 0 && (
        <section className="space-y-4">
          <BodyMd className="text-default-secondary font-medium" as="h3">
            {t("contactInformation")}
          </BodyMd>
          <ul className="space-y-4">
            {contacts.map(({ type, value }) => (
              <li key={value} className="flex items-center gap-4 w-fit">
                <span className="material-symbols-outlined outline-icon text-primary">
                  {type}
                </span>
                <a
                  href={type === "call" ? `tel:${value}` : `mailto:${value}`}
                  className="hover:underline"
                >
                  {value}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {socials.length > 0 && (
        <section className="space-y-4">
          <BodyMd className="text-default-secondary font-medium" as="h3">
            {t("connectUsOn")}
          </BodyMd>
          <ul className="flex flex-wrap gap-3">
            {socials.map(({ type, value }) => (
              <li key={type}>
                <ButtonLink
                  aria-label={type}
                  intent="outline"
                  size="2"
                  target="_blank"
                  href={getSocialProfileUrl(type, value)}
                  iconStart={socialIcons[type]}
                >
                  {value.startsWith("@") ? value : `@${value}`}
                </ButtonLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export { LoginContactSupportDialog };

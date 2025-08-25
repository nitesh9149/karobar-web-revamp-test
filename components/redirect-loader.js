import { cn } from "@/utils";
import { BodyLg } from "./ui/typography";
import { createPortal } from "react-dom";
import { useTranslation } from "@/lib/next-i18next";

function RedirectLoader({ children, portal = true, className }) {
  const { t } = useTranslation();

  const content = (
    <div className="fixed inset-0 z-50  bg-overlay-overlay  flex items-center justify-center">
      <div
        className={cn(
          "max-w-xs shadow-5 rounded-5 border border-border w-full bg-secondary p-6",
          className,
        )}
      >
        <div className="flex gap-3 items-center">
          <span className="animate-spin">
            <svg
              aria-hidden
              focusable={false}
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              fill="none"
              viewBox="0 0 19 19"
            >
              <path
                fill="#65636D"
                fillRule="evenodd"
                d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                clipRule="evenodd"
              ></path>
            </svg>
          </span>
          <BodyLg className="font-normal">
            {children ?? `${t("redirecting")}...`}
          </BodyLg>
        </div>
      </div>
    </div>
  );
  return portal ? createPortal(content, document.body) : content;
}

function RedirectLoaderForChooseAccount() {
  const { t } = useTranslation();
  return (
    <RedirectLoader className="max-w-[400px]">
      {t("redirectingToChooseAccount")}
    </RedirectLoader>
  );
}

export { RedirectLoader, RedirectLoaderForChooseAccount };

import { cn } from "@/utils";
import { BodySm, HeadingLg } from "./typography";
import { GoBackButton } from "./go-back-button";
import { ComponentProps, ElementType } from "react";
import { useTranslation } from "next-i18next";

function Page<T extends ElementType = "section">({
  as,
  className,
  ...props
}: {
  as?: T;
  className?: string;
} & ComponentProps<T>) {
  const Comp = as || "section";
  return <Comp className={cn("md:p-6 p-4", className)} {...props} />;
}

function PageHeader({
  back = false,
  title,
  subtitle,
  children,
}: {
  back?: boolean;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div>
      <div className="gap-x-3 flex items-center">
        {back && <GoBackButton />}
        <HeadingLg>{t(title)}</HeadingLg>
        {children}
      </div>
      {subtitle && <BodySm className="mt-2">{t(subtitle)}</BodySm>}
    </div>
  );
}

function ResponsivePageHeader({ back = false, title, children }) {
  const { t } = useTranslation();
  return (
    <header>
      <div className="gap-x-3 gap-y-3 flex items-center justify-between flex-wrap">
        <div className="gap-x-3 flex items-center">
          {back && <GoBackButton />}
          <HeadingLg>{t(title)}</HeadingLg>
        </div>
        {children}
      </div>
    </header>
  );
}

function PageActions({ className, ...otherProps }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "sm:ml-auto flex flex-col sm:flex-row items-start sm:items-center gap-2",
        className,
      )}
      {...otherProps}
    />
  );
}

export { Page, PageHeader, PageActions, ResponsivePageHeader };

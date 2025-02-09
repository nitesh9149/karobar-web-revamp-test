import { cn } from "@/utils";
import { BodySm, HeadingLg } from "./typography";
import { GoBackButton } from "./go-back-button";
import { ComponentProps } from "react";

function Page({ as: Comp = "section", className, ...props }) {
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
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="gap-x-3 flex items-center">
        {back && <GoBackButton />}
        <HeadingLg>{title}</HeadingLg>
        {children}
      </div>
      {subtitle && <BodySm className="mt-2">{subtitle}</BodySm>}
    </div>
  );
}

function ResponsivePageHeader({ back = false, title, children }) {
  return (
    <header>
      <div className="gap-x-3 gap-y-3 flex items-center justify-between flex-wrap">
        <div className="gap-x-3 flex items-center">
          {back && <GoBackButton />}
          <HeadingLg>{title}</HeadingLg>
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

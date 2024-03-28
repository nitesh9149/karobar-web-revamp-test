import { cn } from "@/lib/utils";
import { BodySm, HeadingLg } from "./typography";
import { GoBackButton } from "./go-back-button";

function Page({ as: Comp = "section", className, ...props }) {
  return <Comp className={cn("md:p-6 p-4", className)} {...props} />;
}

function PageHeader({ back = false, title, subtitle, children }) {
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

function PageActions({ className, ...otherProps }) {
  return (
    <div
      className={cn(
        "md:ml-auto flex flex-col sm:flex-row items-start sm:items-center gap-2",
        className
      )}
      {...otherProps}
    />
  );
}

export { Page, PageHeader, PageActions };

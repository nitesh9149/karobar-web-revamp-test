import { DownloadAppCard } from "@/components/download-app-card";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { cn } from "@/utils";
import { NextSeo } from "next-seo";
import { Fragment } from "react";

function DownloadAppPage() {
  return (
    <Fragment>
      <NextSeo title="Download App" />
      <div
        className={cn(
          "grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto"
        )}
      >
        <DownloadAppCard />
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(DownloadAppPage);
export default DownloadAppPage;

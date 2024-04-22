import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { ChangeLogList } from "@/components/change-logs/change-log-list";
import Head from "next/head";

export default function ChangeLog() {
  return (
    <>
      <Head>
        <title>Change Log</title>
      </Head>
      <section className="px-6 pt-8">
        <div className="max-w-[690px] mx-auto">
          <header>
            <HeadingXl className="pb-3">
              Check out what&apos;s new at New Karobar
            </HeadingXl>
            <BodyMd className="text-default-secondary">
              Don&apos;t miss anything from Karobar{" "}
            </BodyMd>
          </header>
          <div className="pt-10">
            <ChangeLogList />
          </div>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(ChangeLog);

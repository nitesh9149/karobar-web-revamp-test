import Image from "next/image";
import { ImportStep } from "../import-step";
import { DownloadSampleButton } from "../download-sample-button";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { useTranslation } from "next-i18next";

function ImportPartiesSteps() {
  const { t } = useTranslation();
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title={t("downloadFileAndImportData")}
          description={t("downloadSampleExcelAndEnterYourData")}
        >
          <figure className="relative aspect-[4.8]">
            <Image
              alt="Import Sample"
              fill
              className="object-cover"
              src={"/img/party-sample.png"}
            />
          </figure>

          <div className="flex md:flex-row flex-col gap-3 mt-4">
            <DownloadSampleButton sample="party">
              {t("downloadSampleFile")}
            </DownloadSampleButton>

            {/* <WatchVideoDialog
              size="2"
              title="Parties Watch Video"
              linkEmbed="GK66jfthQF8?si=RBYb8d63lSGIU5q5"
              videoLabel="Watch Video"
            /> */}
          </div>
        </ImportStep>
        <ImportStep
          className="max-w-[340px]"
          title={t("reviewAndAdjustData")}
          description={t("reviewTheDataToBeImported")}
        />
        <ImportStep
          className="max-w-[340px]"
          title={t("confirmAndImport")}
          description={t("importProcess")}
        />
      </ol>
    </div>
  );
}

export { ImportPartiesSteps };
